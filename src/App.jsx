import { BrowserRouter, Route, Routes } from "react-router-dom";

import MakeQr from "./components/MakeQr";
import QrScanner from "./pages/QrScanner";
import LoginPage from "./pages/LoginPage ";
import SignInPage from "./pages/SignInPage";
import QuestionPage from "./pages/QuestionPage";
import LeaderboardPage from "./pages/LeaderboardPage";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/scan" element={<QrScanner />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignInPage />} />
        <Route path="/quastion" element={<QuestionPage />} />
        <Route
          path="/qr"
          element={<MakeQr text="google.com?utm_source=qr" />}
        />
       
<Route path="/leaderboard" element={<LeaderboardPage />} />
              
      </Routes>
    </BrowserRouter>
  );
}

export default App;
