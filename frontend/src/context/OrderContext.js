import { createContext, useReducer } from 'react';

const reducer = (state, { type, payload }) => {
  if (type === "loading") return { ...state, statusOrder: "loading", errorOrder: undefined };
  if (type === "finished") return { statusOrder: "finished", dataOrder: payload, errorOrder: undefined  };
  if (type === "error") return { ...state, statusOrder: "error", errorOrder: payload };
  return state;
};

export const OrderContext = createContext();

export const OrderContextProvider = ({ children }) => {

  const initialState = {
    statusOrder: 'idle',
    dataOrder: undefined,
    errorOrder: undefined
  }
  const [stateOrder, dispatch] = useReducer(reducer, initialState);

  //get orders
  const asyncGetOrder  = () => {
    dispatch({ type: "loading" });
    fetch("http://localhost:3001/order")
    .then(response =>  response.json())
    .then( res => {
      dispatch({ type: "finished", payload: res });
    })
    .catch((ex) => {
      console.log("Error: " + ex.statusText);
      dispatch({type: 'error', payload: ex.statusText});
    });
  };

  //get orders by predpr
  const asyncGetOrderByPredpr  = (predpr_id) => {
    dispatch({ type: "loading" });
    fetch(`http://localhost:3001/order/by-predpr/${predpr_id}`)
    .then(response =>  response.json())
    .then( res => {
      dispatch({ type: "finished", payload: res });
    })
    .catch((ex) => {
      console.log("Error: " + ex.statusText);
      dispatch({type: 'error', payload: ex.statusText});
    });
  };

  //add order
  const asyncAddOrder  = (name, predpr_id) => {
    dispatch({ type: "loading" });
    const promise = fetch("http://localhost:3001/order",{
      method: 'POST',
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({name: name, predpr_id: predpr_id })
    })
    .then(response =>  response.json());

    promise.then((response)=>{
      if(response.status !== 200){
        console.log(response.message);
        dispatch({type: 'error', payload:response.message});
      }
    });
    
    promise.then(() => {
      return fetch("http://localhost:3001/order");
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

  //delete order
  const asyncDeleteOrder  = (id) => {
    dispatch({ type: "loading" });
    const promise = fetch("http://localhost:3001/order",{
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
      return fetch("http://localhost:3001/order");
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

  //edit order
  const asyncEditOrder  = (id, name, predpr_id) => {
    dispatch({ type: "loading" });
    const promise = fetch("http://localhost:3001/order",{
      method: 'PUT',
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, name: name, predpr_id: predpr_id })
    })
    .then(response =>  response.json());

    promise.then((response)=>{
      if(response.status !== 200){
        console.log(response.message);
        dispatch({type: 'error', payload:response.message});
      }
    });
    
    promise.then(() => {
      return fetch("http://localhost:3001/order");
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
    <OrderContext.Provider value={{
        stateOrder,
        dispatchGetOrder: asyncGetOrder,
        dispatchGetOrderByPredpr: asyncGetOrderByPredpr,
        dispatchAddOrder: asyncAddOrder,
        dispatchDeleteOrder: asyncDeleteOrder,
        dispatchEditOrder: asyncEditOrder
    }}>
      {children}
    </OrderContext.Provider>
  )
}