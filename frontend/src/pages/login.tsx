import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle, Banana } from "lucide-react";
import { login } from "../api/auth";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const { loginUser } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
        const response = await login(username, password);

        loginUser(response.data.accessToken);

        navigate("/dashboard");
    } catch (err: any) {
        setError(
        err.response?.data?.message || "Invalid username or password."
        );
    } finally {
        setLoading(false);
    }
    };

  return (
    <div className="min-h-screen bg-[#F8FAF8] flex">
      {/* Left Side */}
      <div className="hidden lg:flex w-1/2 bg-green-700 text-white p-12 flex-col justify-between">

        <div>

          <div className="flex items-center gap-3">
            <Banana size={36} />
            <h1 className="text-3xl font-bold">
              Code Banana
            </h1>
          </div>

          <p className="mt-4 text-green-100 text-lg">
            Fast. Accurate. Simple.
          </p>

        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 text-gray-800">

          <h2 className="text-xl font-semibold">
            Today's Overview
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-4">

            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-gray-500 text-sm">
                Revenue
              </p>
              <h3 className="text-2xl font-bold text-green-700">
                ₹54,800
              </h3>
            </div>

            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-gray-500 text-sm">
                Sales
              </p>
              <h3 className="text-2xl font-bold">
                26
              </h3>
            </div>

            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-gray-500 text-sm">
                Products
              </p>
              <h3 className="text-2xl font-bold">
                560
              </h3>
            </div>

            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-gray-500 text-sm">
                Customers
              </p>
              <h3 className="text-2xl font-bold">
                85
              </h3>
            </div>

          </div>

        </div>

        <div className="text-green-100 text-sm">
          © 2026 code Banana 
        </div>

      </div>

      {/* Right Side */}

      <div className="flex-1 flex justify-center items-center p-8">

        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-10">

          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <Banana
                className="text-green-700"
                size={34}
              />
            </div>
          </div>

          <h2 className="text-3xl font-bold text-center mt-5">
            Welcome Back
          </h2>

          <p className="text-gray-500 text-center mt-2">
            Sign in to continue
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >

            <div>

              <label className="block text-sm font-medium mb-2">
                Username
              </label>

              <input
                className="w-full border rounded-lg px-4 py-3 outline-none focus:border-green-600"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
              />

            </div>

            <div>

              <label className="block text-sm font-medium mb-2">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full border rounded-lg px-4 py-3 pr-12 outline-none focus:border-green-600"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
               />
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-3 text-gray-500"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>

            </div>

            <button
              disabled={loading}
              className="w-full bg-green-700 hover:bg-green-800 text-white py-3 rounded-lg font-semibold transition flex justify-center items-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </button>

          </form>

        </div>

      </div>

    </div>
  );
}


