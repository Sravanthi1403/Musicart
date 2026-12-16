import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { AppContextProvider } from "./store/AppContext.jsx";
import { ToastContainer } from "react-toastify";
import axios from "axios";

["post", "put", "patch", "delete"].forEach(method => {
    axios.defaults.headers[method]["X-CSRF-Protection"] = "1";
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <AppContextProvider>
    <React.StrictMode>
      <App />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        toastClassName="toastBody"
      />
    </React.StrictMode>
  </AppContextProvider>
);
