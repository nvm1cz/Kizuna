const number = new Intl.NumberFormat('vi-VN', {maximumFractionDigits: 2});
const display = value => number.format(value);

function controlValues(controls, values) {
  return controls.map(({id, initial, min, max}) => {
    const value = Number(values?.[id] ?? initial);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : initial;
  });
}

const webControls = [
  {id: 'work', label: 'Thời gian xử lý JavaScript', min: 0, max: 2000, step: 50, initial: 800, unit: 'ms'},
  {id: 'wait', label: 'Thời gian chờ phản hồi mạng', min: 0, max: 2000, step: 50, initial: 1100, unit: 'ms'}
];

function completionSteps(first, complete, end) {
  return [[0, 0], [first, 0], [first, 1], [complete, 1], [complete, 2], [end, 2]];
}

const regressionControls = [
  {id: 'slope', label: 'Hệ số góc', min: -1, max: 4, step: 0.1, initial: 1.2, unit: ''},
  {id: 'intercept', label: 'Hệ số chặn', min: -3, max: 5, step: 0.1, initial: 0.5, unit: ''}
];
const observations = [[0, 1.2], [1, 2.7], [2, 4.9], [3, 7], [4, 8.7], [5, 11.5]];

const samplingControls = [
  {id: 'period', label: 'Chu kỳ lấy mẫu', min: 1, max: 20, step: 1, initial: 5, unit: 'giây'},
  {id: 'threshold', label: 'Ngưỡng cảnh báo', min: 26, max: 35, step: 1, initial: 30, unit: '°C'}
];
const temperatureEnd = 60;
const temperatureBase = 24;
const temperatureRise = 10;
const peakTime = 20;
const peakHalfWidth = 4;

function temperatureAt(time) {
  const distanceFromPeak = Math.abs(time - peakTime);
  return temperatureBase + temperatureRise * Math.max(0, 1 - distanceFromPeak / peakHalfWidth);
}

export const simulations = [
  {
    id: 'web-async',
    title: 'Chờ mạng và xử lý JavaScript',
    nodeId: 'web-async',
    intro: 'So sánh hai cách xếp công việc trong mô hình đơn giản. Bạn có thể gửi yêu cầu sau khi xử lý JavaScript xong hoặc gửi trước để thời gian chờ mạng chồng lên thời gian xử lý.',
    controls: webControls,
    plot: {xLabel: 'Thời gian (ms)', yLabel: 'Số chặng đã xong', yTicks: [0, 1, 2]},
    evaluate(values) {
      const [work, wait] = controlValues(webControls, values);
      const sequential = work + wait;
      const overlapping = Math.max(work, wait);
      const end = Math.max(250, (Math.floor(sequential / 250) + 1) * 250);
      return {
        xDomain: [0, end],
        yDomain: [0, 2],
        series: [
          {label: 'Xử lý rồi gửi yêu cầu', style: 'line', points: completionSteps(work, sequential, end)},
          {label: 'Gửi yêu cầu trước', style: 'line', points: completionSteps(Math.min(work, wait), overlapping, end)}
        ],
        metrics: [
          ['Xong khi xử lý rồi gửi', `${display(sequential)} ms`],
          ['Xong khi gửi trước', `${display(overlapping)} ms`],
          ['Thời gian tiết kiệm', `${display(sequential - overlapping)} ms`]
        ],
        interpretation: 'Hai chặng là xử lý JavaScript và chờ mạng. Phản hồi có thể đến khi JavaScript vẫn bận. Mã xử lý phản hồi phải đợi cả hai chặng hoàn tất.'
      };
    }
  },
  {
    id: 'ml-regression',
    title: 'Khớp đường hồi quy tuyến tính',
    nodeId: 'ml-regression',
    intro: 'Thay đổi hai hệ số để đường dự đoán đi gần sáu điểm dữ liệu giả lập hơn. Quan sát RMSE thay đổi theo từng lần điều chỉnh.',
    controls: regressionControls,
    plot: {xLabel: 'Đầu vào x', yLabel: 'Đầu ra y'},
    evaluate(values) {
      const [slope, intercept] = controlValues(regressionControls, values);
      const predict = x => slope * x + intercept;
      const squaredError = observations.reduce((sum, [x, y]) => sum + (y - predict(x)) ** 2, 0);
      const equation = `${display(slope)}x ${intercept < 0 ? '−' : '+'} ${display(Math.abs(intercept))}`;
      return {
        xDomain: [-0.25, 5.25],
        yDomain: [-10, 30],
        series: [
          {label: 'Đường dự đoán', style: 'line', points: [[0, predict(0)], [5, predict(5)]]},
          {label: 'Điểm quan sát', style: 'points', points: observations}
        ],
        metrics: [['Phương trình', `ŷ = ${equation}`], ['RMSE', display(Math.sqrt(squaredError / observations.length))]],
        interpretation: 'Hệ số góc đổi độ nghiêng. Hệ số chặn dịch đường lên hoặc xuống. RMSE nhỏ hơn cho biết dự đoán gần các điểm quan sát hơn theo thước đo này.'
      };
    }
  },
  {
    id: 'iot-sampling',
    title: 'Lấy mẫu nhiệt độ và cảnh báo',
    nodeId: 'iot-hardware',
    intro: 'Tín hiệu giả lập có một đợt tăng nhiệt ngắn. Hãy đổi chu kỳ lấy mẫu hoặc ngưỡng để xem cảm biến có ghi nhận đợt tăng này hay không.',
    controls: samplingControls,
    plot: {xLabel: 'Thời gian (giây)', yLabel: 'Nhiệt độ (°C)'},
    evaluate(values) {
      const [period, threshold] = controlValues(samplingControls, values);
      const signalTimes = [0, peakTime - peakHalfWidth, peakTime, peakTime + peakHalfWidth, temperatureEnd];
      const signal = signalTimes.map(time => [time, temperatureAt(time)]);
      const samples = Array.from({length: Math.floor(temperatureEnd / period) + 1}, (_, index) => {
        const time = index * period;
        return [time, temperatureAt(time)];
      });
      const alerts = samples.filter(([, temperature]) => temperature >= threshold).length;
      let interpretation = 'Có ít nhất một mẫu đạt ngưỡng. Thử tăng khoảng cách giữa các lần đo để xem cảnh báo thay đổi ra sao.';
      if (threshold > temperatureAt(peakTime)) {
        interpretation = 'Ngưỡng cảnh báo cao hơn đỉnh nhiệt độ của tín hiệu giả lập.';
      } else if (!alerts) {
        interpretation = 'Tín hiệu chạm hoặc vượt ngưỡng giữa các lần đo nên cảm biến bỏ lỡ đợt tăng nhiệt.';
      }
      return {
        xDomain: [0, temperatureEnd],
        yDomain: [20, 36],
        series: [
          {label: 'Tín hiệu giả lập', style: 'line', points: signal},
          {label: 'Ngưỡng cảnh báo', style: 'line', points: [[0, threshold], [temperatureEnd, threshold]]},
          {label: 'Mẫu cảm biến', style: 'points', points: samples}
        ],
        metrics: [
          ['Số mẫu', display(samples.length)],
          ['Số mẫu đạt ngưỡng', display(alerts)],
          ['Đỉnh ghi nhận được', `${display(Math.max(...samples.map(([, temperature]) => temperature)))} °C`]
        ],
        interpretation
      };
    }
  }
];
