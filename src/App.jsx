import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import AllPostsPage from "./pages/AllPostsPage";
import PostDetail from "./pages/PostDetail";
import Footer from "./components/Footer";
import { ROUTES } from "./config";
import { AuthProvider } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";

import DashboardPage from "./pages/DashboardPage";
import EditPostPage from "./pages/EditPostPage";
import PublicProfilePage from "./pages/PublicProfilePage";

function App() {
  return (
    <AuthProvider>
      <div className="flex flex-col min-h-screen bg-background text-text-primary">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
          <Routes>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.POSTS} element={<AllPostsPage />} />
            <Route path={ROUTES.POST_DETAIL} element={<PostDetail />} />
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
            <Route path="/dashboard/edit/:slug" element={<EditPostPage />} />
            <Route path="/author/:username" element={<PublicProfilePage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;
