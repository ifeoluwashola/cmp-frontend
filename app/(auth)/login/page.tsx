"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  
  const [isLoginView, setIsLoginView] = useState(true);
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (isLoginView) {
        const user = await login(email, password);
        if (user.isPlatformOwner) {
          router.push("/admin/dashboard");
        } else {
          router.push("/dashboard");
        }
      } else {
        await register(organizationName, email, password);
        // Assuming register auto-logins and we want to go to standard dashboard for now
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50/50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">{isLoginView ? "Welcome back" : "Create an account"}</CardTitle>
          <CardDescription>
            {isLoginView ? "Enter your credentials below to login" : "Enter your credentials below to create your account"}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {!isLoginView && (
              <div className="space-y-2">
                <Label htmlFor="organizationName">Organization Name</Label>
                <Input 
                  id="organizationName" 
                  type="text" 
                  placeholder="Acme Corp" 
                  required={!isLoginView}
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading ? "Please wait..." : (isLoginView ? "Login" : "Sign Up")}
            </Button>
            <div className="text-sm text-center text-gray-500">
              {isLoginView ? "Don't have an account? " : "Already have an account? "}
              <button 
                type="button" 
                className="text-primary hover:underline" 
                onClick={() => setIsLoginView(!isLoginView)}
              >
                {isLoginView ? "Sign up" : "Login"}
              </button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
