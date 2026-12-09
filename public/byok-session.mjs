const NAME='tsukumogami_api_key';
export function readKey(scope){
 let key='',legacy='',ok=true;
 try{key=scope.sessionStorage.getItem(NAME)||'';}catch{ok=false;}
 try{legacy=scope.localStorage.getItem(NAME)||'';}catch{ok=false;}
 if(!key&&legacy){key=legacy;try{scope.sessionStorage.setItem(NAME,key);}catch{ok=false;}}
 try{scope.localStorage.removeItem(NAME);}catch{ok=false;}
 return {key,ok};
}
export function saveKey(scope,value){
 let ok=true;
 try{scope.localStorage.removeItem(NAME);}catch{ok=false;}
 try{const v=value.trim();v?scope.sessionStorage.setItem(NAME,v):scope.sessionStorage.removeItem(NAME);}catch{ok=false;}
 return ok;
}
