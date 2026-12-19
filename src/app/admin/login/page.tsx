import LoginForm from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm rounded-lg bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">Shop admin</h1>
      <p className="mb-4 text-sm text-gray-600">Log in to manage products.</p>
      <LoginForm />
    </div>
  );
}
