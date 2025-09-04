import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PostResetPasswordPage() {
  const navigate = useNavigate();
  const handleLoginPage = () => {
    navigate("/login");
  };

  return (
    <div className="w-screen h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-3xl shadow-lg p-8 max-w-lg w-full">
        <div className="text-center">
          <div className="mb-6 flex justify-center">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Password Changed Successfully!
          </h2>

          <p className="text-gray-600 mb-8  leading-relaxed">
            You can now log in with your new credentials.
          </p>

          <Button
            onClick={handleLoginPage}
            className="w-full py-3 text-base font-medium !bg-gray-900 hover:!bg-gray-700 transition-colors"
          >
            Go to Login Page
          </Button>
        </div>
      </div>
    </div>
  );
}
