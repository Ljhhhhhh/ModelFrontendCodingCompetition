import React from "react";
import ReactDOM from "react-dom/client";
import { AppProvider } from "./appContext";
import { AppLayout } from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProvider>
      <AppLayout />
    </AppProvider>
  </React.StrictMode>
);
