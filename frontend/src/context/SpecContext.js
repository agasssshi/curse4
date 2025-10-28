import { createContext, useReducer } from 'react';

const reducer = (state, { type, payload }) => {
  if (type === "loading") return { ...state, statusSpec: "loading", errorSpec: undefined };
  if (type === "finished") return { statusSpec: "finished", dataSpec: payload, errorSpec: undefined  };
  if (type === "error") return { ...state, statusSpec: "error", errorSpec: payload };
  return state;
};

export const SpecContext = createContext();

export const SpecContextProvider = ({ children }) => {

  const initialState = {
    statusSpec: 'idle',
    dataSpec: undefined,
    errorSpec: undefined
  }
  const [stateSpec, dispatch] = useReducer(reducer, initialState);

  //get spec
  const asyncGetSpec  = () => {
    dispatch({ type: "loading" });
    fetch("http://localhost:3001/spec")
    .then(response =>  response.json())
    .then( res => {
      dispatch({ type: "finished", payload: res });
    })
    .catch((ex) => {
      console.log("Error: " + ex.statusText);
      dispatch({type: 'error', payload: ex.statusText});
    });
  };

  //get spec by order
  const asyncGetSpecByOrder  = (order_id) => {
    dispatch({ type: "loading" });
    fetch(`http://localhost:3001/spec/by-order/${order_id}`)
    .then(response =>  response.json())
    .then( res => {
      dispatch({ type: "finished", payload: res });
    })
    .catch((ex) => {
      console.log("Error: " + ex.statusText);
      dispatch({type: 'error', payload: ex.statusText});
    });
  };

  //add spec
  const asyncAddSpec  = (order_id, prod_id, kol) => {
    dispatch({ type: "loading" });
    const promise = fetch("http://localhost:3001/spec",{
      method: 'POST',
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({order_id: order_id, prod_id: prod_id, kol: kol })
    })
    .then(response =>  response.json());

    promise.then((response)=>{
      if(response.status !== 200){
        console.log(response.message);
        dispatch({type: 'error', payload:response.message});
      }
    });
    
    promise.then(() => {
      return fetch(`http://localhost:3001/spec/by-order/${order_id}`);
    })
    .then(response =>  response.json())
    .then(response => {
      dispatch({type: "finished", payload: response});
    })
    .catch((ex) => {
      console.log("Error: " + ex.statusText);
      dispatch({type: 'error', payload: ex.statusText});
    });
  };

  //delete spec
  const asyncDeleteSpec  = (id, order_id) => {
    dispatch({ type: "loading" });
    const promise = fetch("http://localhost:3001/spec",{
      method: 'DELETE',
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ id: id })
    })
    .then(response =>  response.json());

    promise.then((response)=>{
      if(response.status !== 200){
        console.log(response.message);
        dispatch({type: 'error', payload:response.message});
      }
    });
    
    promise.then(() => {
      return fetch(`http://localhost:3001/spec/by-order/${order_id}`);
    })
    .then(response =>  response.json())
    .then(response => {
      dispatch({type: "finished", payload: response});
    })
    .catch((ex) => {
      console.log("Error: " + ex.statusText);
      dispatch({type: 'error', payload: ex.statusText});
    });
  };

  //edit spec
  const asyncEditSpec  = (id, order_id, prod_id, kol) => {
    dispatch({ type: "loading" });
    const promise = fetch("http://localhost:3001/spec",{
      method: 'PUT',
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, order_id: order_id, prod_id: prod_id, kol: kol })
    })
    .then(response =>  response.json());

    promise.then((response)=>{
      if(response.status !== 200){
        console.log(response.message);
        dispatch({type: 'error', payload:response.message});
      }
    });
    
    promise.then(() => {
      return fetch(`http://localhost:3001/spec/by-order/${order_id}`);
    })
    .then(response =>  response.json())
    .then(response => {
      dispatch({type: "finished", payload: response});
    })
    .catch((ex) => {
      console.log("Error: " + ex.statusText);
      dispatch({type: 'error', payload: ex.statusText});
    });
  };

  return (
    <SpecContext.Provider value={{
        stateSpec,
        dispatchGetSpec: asyncGetSpec,
        dispatchGetSpecByOrder: asyncGetSpecByOrder,
        dispatchAddSpec: asyncAddSpec,
        dispatchDeleteSpec: asyncDeleteSpec,
        dispatchEditSpec: asyncEditSpec
    }}>
      {children}
    </SpecContext.Provider>
  )
}