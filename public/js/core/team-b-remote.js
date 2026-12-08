/** Read-only snapshot of the optional Team B backend, scoped to current user. */
export const teamBRemote={uid:null,token:0,status:'idle',mistakes:[],peers:[],requests:[],profile:null,error:''};
export function resetTeamBRemote(uid){
  if(teamBRemote.uid!==uid)Object.assign(teamBRemote,{uid,token:teamBRemote.token+1,status:'idle',mistakes:[],peers:[],requests:[],profile:null,error:''});
  return teamBRemote;
}
