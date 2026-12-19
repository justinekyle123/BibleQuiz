import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F6FB] p-6">
      <SignUp />
    </div>
  );
}
