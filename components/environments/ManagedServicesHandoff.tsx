"use client";

import { useState } from "react";
import { updateEnvironmentRole } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ExternalLink, ShieldCheck, ChevronRight } from "lucide-react";

interface Props {
  envId: string;
  externalId: string;
  onSuccess: () => void;
}

export function ManagedServicesHandoff({ envId, externalId, onSuccess }: Props) {
  const [roleArn, setRoleArn] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLaunch = () => {
    const bucket = process.env.NEXT_PUBLIC_CLOUDFORMATION_BUCKET || "kybern-cmp-templates";
    const platformAccountId = process.env.NEXT_PUBLIC_KYBERN_NEXUS_ACCOUNT_ID || "251478238597";
    const templateURL = `https://s3.amazonaws.com/${bucket}/cmp-provisioning.yaml`;
    const stackName = "KybernNexus-Provisioning-Integration";
    const awsUrl = `https://console.aws.amazon.com/cloudformation/home?region=us-east-1#/stacks/create/review?templateURL=${templateURL}&stackName=${stackName}&param_ExternalId=${externalId}&param_KybernNexusAccountId=${platformAccountId}`;
    window.open(awsUrl, "_blank");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await updateEnvironmentRole(envId, roleArn.trim());
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to update provisioning role");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-md border-indigo-100 bg-indigo-50/20 mb-8 overflow-hidden">
      <div className="h-1 bg-indigo-500 w-full" />
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <CardTitle className="text-xl text-indigo-950">Enable Managed Deployments</CardTitle>
            <CardDescription className="text-indigo-800/80">
              Provide a Provisioning Role to allow Kybern Nexus to securely deploy and manage infrastructure in this environment.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-lg border border-indigo-100 shadow-sm">
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-sm font-semibold text-indigo-900">Step 1: Deploy Provisioning Stack</p>
            <p className="text-xs text-indigo-700/70">Launch the CloudFormation template to create the cross-account provisioning role.</p>
          </div>
          <Button 
            onClick={handleLaunch} 
            className="whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all active:scale-95"
          >
            Launch AWS CloudFormation <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="provisioningRoleArn" className="font-semibold text-indigo-900 flex items-center gap-2">
              Step 2: Enter Provisioning Role ARN
            </Label>
            <Input
              id="provisioningRoleArn"
              value={roleArn}
              onChange={(e) => setRoleArn(e.target.value)}
              placeholder="arn:aws:iam::123456789012:role/CMP-ProvisioningIntegration"
              required
              className="h-11 font-mono text-sm border-indigo-200 focus:ring-indigo-500"
            />
          </div>
          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded border border-red-200">{error}</div>}
        </form>
      </CardContent>
      <CardFooter className="bg-indigo-50/50 py-4 border-t border-indigo-100 flex justify-end">
        <Button 
          onClick={handleSubmit}
          size="lg" 
          className="bg-indigo-900 hover:bg-black text-white shadow-lg transition-all active:scale-95" 
          disabled={isLoading || !roleArn}
        >
          {isLoading ? "Enabling..." : "Enable Managed Services"} <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}
