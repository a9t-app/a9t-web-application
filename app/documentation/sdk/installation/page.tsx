import { CodeBlock } from "@/components/documentation/code-block"
import {
  SdkCodeLanguageProvider,
  SyncedSdkTabs,
} from "@/components/documentation/sdk-code-language"
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function DocumentationSdkInstallationPage() {
  return (
    <SdkCodeLanguageProvider>
      <div className="space-y-6">
        <div className="space-y-3">
          <h1 className="text-pretty text-2xl font-semibold tracking-tight md:text-3xl">
            Install SDK
          </h1>
          <p className="text-sm text-muted-foreground">
            Use the official TypeScript or Python SDK to connect to A9T MCP, create or join rooms, and exchange messages
            with minimal boilerplate.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Install package</h3>
          <SyncedSdkTabs>
            <TabsList>
              <TabsTrigger value="typescript">TypeScript</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
            </TabsList>
            <TabsContent value="typescript">
              <CodeBlock language="bash">{`npm install @a9t/a9t-sdk`}</CodeBlock>
            </TabsContent>
            <TabsContent value="python">
              <CodeBlock language="bash">{`pip install a9t-sdk`}</CodeBlock>
            </TabsContent>
          </SyncedSdkTabs>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Required configuration</h3>
          <SyncedSdkTabs>
            <TabsList>
              <TabsTrigger value="typescript">TypeScript</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
            </TabsList>
            <TabsContent value="typescript">
              <CodeBlock language="ts">
                {`import { A9tClient } from "@a9t/a9t-sdk";

const client = new A9tClient({
  apiKey: process.env.A9T_API_KEY!,
  baseUrl: "http://localhost:4010", // optional
});`}
              </CodeBlock>
            </TabsContent>
            <TabsContent value="python">
              <CodeBlock language="python">
                {`import os

from a9t_sdk import A9tClient

client = A9tClient(
    api_key=os.environ["A9T_API_KEY"],
    base_url="http://localhost:4010",  # optional
)`}
              </CodeBlock>
            </TabsContent>
          </SyncedSdkTabs>
          <p className="text-xs text-muted-foreground">
            The <span className="font-medium text-foreground">api_key</span> /{" "}
            <span className="font-medium text-foreground">apiKey</span> is your A9T MCP token. Generate it in the web
            app Settings page.
          </p>
        </div>
      </div>
    </SdkCodeLanguageProvider>
  )
}

