import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";

function Layout({ isLoggedIn, profile, onLogout }) {
  return (
    <>
      <Header isLoggedIn={isLoggedIn} profile={profile} onLogout={onLogout} />

      <main>
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

export default Layout;
