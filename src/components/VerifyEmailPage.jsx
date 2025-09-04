import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";

export default function VerifyEmailPage() {
  const { userId, hash } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const url = `${
          import.meta.env.VITE_API_BASE_URL
        }/verify-email/${userId}/${hash}?${searchParams.toString()}`;

        await axios.get(url, {
          headers: {
            Accept: "application/json",
          },
        });

        setStatus("success");
      } catch (error) {
        setStatus("error");
      }
    };

    verifyEmail();
  }, [userId, hash, searchParams]);

  return (
    <div className="w-screen h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-3xl shadow-lg p-8 max-w-lg w-full text-center">
        {status === "loading" && (
          <p className="text-gray-600 text-lg">Verifying your email...</p>
        )}

        {status === "success" && (
          <>
            <div className="mb-6 flex justify-center">
              <div className="bg-green-100 rounded-full p-4">
                <CheckCircle2 className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              Email Verified Successfully!
            </h2>
            <p className="text-gray-600 mb-6">
              Your account has been verified. You can now log in.
            </p>
            <Button
              onClick={() => navigate("/login")}
              className="w-full py-3 text-base font-medium !bg-gray-900 hover:!bg-gray-700"
            >
              Go to Login
            </Button>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mb-6 flex justify-center">
              <div className="bg-red-100 rounded-full p-4">
                <XCircle className="h-12 w-12 text-red-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              Verification Failed
            </h2>
            <p className="text-gray-600 mb-6">
              The verification link is invalid or expired.
            </p>
            <Button
              onClick={() => navigate("/login")}
              className="w-full py-3 text-base font-medium !bg-gray-900 hover:!bg-gray-700"
            >
              Go to Login
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
