"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { connectEnvironment } from "@/lib/api";
import { useAuth } from "@/components/AuthContext";

interface Props {
  onSuccess: () => void;
}

export function CloudConnectionCard({ onSuccess }: Props) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("aws");
  const [authType, setAuthType] = useState("iam_cross_account_role");
  const [roleArn, setRoleArn] = useState("");
  const [provisioningRoleArn, setProvisioningRoleArn] = useState("");
  const [regions, setRegions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const payload: any = {
        name,
        provider,
        auth_type: authType,
      };
      
      if (authType === "iam_cross_account_role") {
        if (roleArn.trim() !== "") payload.role_arn = roleArn.trim();
        if (provisioningRoleArn.trim() !== "") payload.provisioning_role_arn = provisioningRoleArn.trim();
      }

      if (regions.trim() !== "") {
        payload.regions = regions.split(",").map(r => r.trim()).filter(r => r !== "");
      }

      await connectEnvironment(payload);
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to connect environment");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto mt-12 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Connect your AWS Account</CardTitle>
        <div className="text-gray-500 mt-2 space-y-4">
          <p>
            To audit your infrastructure, CMP requires read-only access to your AWS account. 
            Please provide an IAM Role ARN that trusts our auditor service.
          </p>
          
          {authType === "iam_cross_account_role" && user?.organizationId && (
            <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Your Unique External ID</p>
              <div className="flex items-center justify-between">
                <code className="text-sm font-mono text-slate-900 break-all">{user.organizationId}</code>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="ml-2 text-xs h-8 px-2"
                  onClick={() => navigator.clipboard.writeText(user.organizationId)}
                >
                  Copy
                </Button>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Paste this into the <strong>ExternalId</strong> parameter of your AWS CloudFormation template.
              </p>
            </div>
          )}
        </div>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="envName" className="font-semibold">Environment Name</Label>
            <Input
              id="envName"
              placeholder="e.g., Production, Staging, QA"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <p className="text-xs text-gray-400">A memorable name to identify this account in your dashboard.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="provider" className="font-semibold">Cloud Provider</Label>
              <select
                id="provider"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              >
                <option value="aws">AWS</option>
                <option value="gcp">Google Cloud Platform</option>
                <option value="azure">Microsoft Azure</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="authType" className="font-semibold">Authentication Type</Label>
              <select
                id="authType"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={authType}
                onChange={(e) => setAuthType(e.target.value)}
              >
                <option value="iam_cross_account_role">IAM Cross Account Role</option>
                <option value="oidc">OIDC</option>
                <option value="service_account_key">Service Account Key</option>
              </select>
            </div>
          </div>

          {authType === "iam_cross_account_role" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="roleArn" className="font-semibold">
                  Audit Role ARN (Read-Only & Billing)
                </Label>
                <Input
                  id="roleArn"
                  placeholder={provider === "aws" ? "arn:aws:iam::123456789012:role/CMP-AuditorRole-region" : "Enter auditor role identifier"}
                  value={roleArn}
                  onChange={(e) => setRoleArn(e.target.value)}
                  required
                />
                <p className="text-xs text-gray-400">Ensure this role has the necessary Auditor policies attached.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="regions" className="font-semibold">Regions to Audit</Label>
                <Input
                  id="regions"
                  placeholder="e.g., eu-west-1, us-east-1"
                  value={regions}
                  onChange={(e) => setRegions(e.target.value)}
                  required
                />
                <p className="text-xs text-gray-400">Comma-separated list of regions where your resources reside.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="provisioningRoleArn" className="font-semibold">
                  Provisioning Role ARN (Infrastructure Deployment)
                </Label>
                <Input
                  id="provisioningRoleArn"
                  placeholder={provider === "aws" ? "arn:aws:iam::123456789012:role/CMP-ProvisioningRole-region" : "Enter provisioning role identifier"}
                  value={provisioningRoleArn}
                  onChange={(e) => setProvisioningRoleArn(e.target.value)}
                />
                <p className="text-xs text-gray-400">Optional. Extends permission for centralized infrastructure staging & deployment.</p>
              </div>
            </>
          )}
          
          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Connecting..." : "Connect Environment"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
