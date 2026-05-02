import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { ROUTES } from "../config";

const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="text-center py-20 text-text-secondary">
        Please{" "}
        <Link to={ROUTES.LOGIN} className="text-accent">
          log in
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12">
      <h1 className="text-3xl font-bold text-accent mb-4">Profile</h1>
      <p className="text-text-primary">Username: @{user.username}</p>
      <p className="text-text-secondary text-sm mt-2">
        More settings coming soon…
      </p>
    </div>
  );
};

export default ProfilePage;
