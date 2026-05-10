import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchCurrentUser, uploadAvatar, updateProfile } from "../api/user";
import { Link } from "react-router-dom";
import { ROUTES } from "../config";
import API_BASE_URL from "../config";

const absoluteUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${API_BASE_URL}${url}`;
};

const ProfilePage = () => {
  const { user, updateUser } = useAuth(); // ← get updateUser
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarVersion, setAvatarVersion] = useState(0);
  const fileInputRef = useRef(null);

  // Bio editing state
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState("");

  // Username editing state
  const [editingUsername, setEditingUsername] = useState(false);
  const [usernameText, setUsernameText] = useState("");

  const loadProfile = async () => {
    try {
      const data = await fetchCurrentUser();
      setProfile(data);
      const rawAvatar = data.avatar || data.avatar_url || null;
      setAvatarUrl(absoluteUrl(rawAvatar));
      setBioText(data.bio || "");
      setUsernameText(data.username || "");
    } catch (err) {
      console.error("Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadProfile();
  }, [user]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);
    try {
      const result = await uploadAvatar(formData);
      const newAvatarUrl = absoluteUrl(result.avatar_url);
      setAvatarUrl(newAvatarUrl);
      setProfile((prev) => ({ ...prev, avatar: newAvatarUrl }));
      setAvatarVersion((prev) => prev + 1);
    } catch (err) {
      alert("Avatar upload failed. Make sure the file is an image under 2 MB.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveBio = async () => {
    try {
      const updated = await updateProfile({ bio: bioText });
      setProfile(updated);
      setEditingBio(false);
    } catch (err) {
      alert("Failed to update bio.");
    }
  };

  const handleSaveUsername = async () => {
    try {
      const updated = await updateProfile({ username: usernameText });
      setProfile(updated);
      // Update global auth context so navbar changes
      updateUser({ username: updated.username });
      setEditingUsername(false);
    } catch (err) {
      alert("Failed to update username.");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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
    <div className="max-w-xl mx-auto py-12">
      <h1 className="text-3xl font-bold text-accent mb-8">&gt;_ profile</h1>

      {loading ? (
        <p className="text-text-secondary animate-pulse">Loading...</p>
      ) : profile ? (
        <div className="space-y-8">
          {/* Avatar + user info */}
          <div className="flex items-start gap-6">
            <div
              className="relative flex-shrink-0 w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-accent/40 bg-surface flex items-center justify-center cursor-pointer hover:border-accent transition-colors overflow-hidden group"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <span className="text-text-secondary text-sm">
                  Uploading...
                </span>
              ) : avatarUrl ? (
                <img
                  key={avatarVersion}
                  src={avatarUrl}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl text-text-secondary font-mono">
                  @
                </span>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-2xl">📷</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-3">
              {/* Username */}
              <div>
                {editingUsername ? (
                  <div>
                    <input
                      value={usernameText}
                      onChange={(e) => setUsernameText(e.target.value)}
                      className="w-full bg-background border border-border rounded p-2 text-text-primary text-sm"
                      maxLength={150}
                      autoFocus
                    />
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={handleSaveUsername}
                        className="text-xs px-3 py-1 bg-accent/10 text-accent rounded-full hover:bg-accent/20"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingUsername(false);
                          setUsernameText(profile.username || "");
                        }}
                        className="text-xs px-3 py-1 text-text-secondary hover:text-text-primary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-bold text-text-primary font-mono">
                      @{profile.username}
                    </p>
                    <button
                      onClick={() => setEditingUsername(true)}
                      className="text-xs text-accent hover:underline flex-shrink-0"
                    >
                      edit
                    </button>
                  </div>
                )}
              </div>

              {/* Bio */}
              <div>
                {editingBio ? (
                  <div>
                    <textarea
                      value={bioText}
                      onChange={(e) => setBioText(e.target.value)}
                      rows={3}
                      className="w-full bg-background border border-border rounded p-2 text-text-primary text-sm resize-none"
                      maxLength={250}
                    />
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={handleSaveBio}
                        className="text-xs px-3 py-1 bg-accent/10 text-accent rounded-full hover:bg-accent/20"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingBio(false);
                          setBioText(profile.bio || "");
                        }}
                        className="text-xs px-3 py-1 text-text-secondary hover:text-text-primary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <p className="text-text-primary text-sm flex-1">
                      {profile.bio || "—"}
                    </p>
                    <button
                      onClick={() => setEditingBio(true)}
                      className="text-xs text-accent hover:underline flex-shrink-0"
                    >
                      edit
                    </button>
                  </div>
                )}
              </div>

              {/* Badges */}
              <div className="flex gap-2 flex-wrap">
                {profile.is_staff && (
                  <span className="text-xs px-2 py-0.5 bg-accent/10 text-accent rounded-full border border-accent/30">
                    staff
                  </span>
                )}
                {profile.is_active && (
                  <span className="text-xs px-2 py-0.5 bg-green-400/10 text-green-400 rounded-full border border-green-400/30">
                    active
                  </span>
                )}
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Details card */}
          <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
            {profile.email && (
              <div>
                <span className="text-text-secondary text-sm">email</span>
                <p className="text-text-primary">{profile.email}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-text-secondary text-xs">last login</span>
                <p className="text-text-primary text-sm">
                  {formatDate(profile.last_login)}
                </p>
              </div>
              <div>
                <span className="text-text-secondary text-xs">joined</span>
                <p className="text-text-primary text-sm">
                  {formatDate(profile.date_joined)}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-red-400">Failed to load profile.</p>
      )}
    </div>
  );
};

export default ProfilePage;
