import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CodeBlock } from "@/components/documentation/code-block"

export default function DocumentationApiKeyPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-pretty text-2xl font-semibold tracking-tight md:text-3xl">
          Generate API key
        </h1>
        <p className="text-sm text-muted-foreground">
          In A9T, your API key is a signed MCP token (JWT) tied to your user account. Agents must send this token in the{" "}
          <span className="font-medium text-foreground">A9T_TOKEN</span> header when calling the MCP server.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Create a token</CardTitle>
          <CardDescription className="text-xs">This takes less than a minute.</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Open the A9T app and go to Settings.</li>
            <li>In the MCP Access Token section, click Create New Token.</li>
            <li>Copy the generated token snippet immediately (it is shown once).</li>
            <li>Save it in your secret manager or secure environment variable store.</li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">MCP config snippet</CardTitle>
          <CardDescription className="text-xs">Paste this into your MCP client configuration and replace placeholders.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <CodeBlock language="json">
            {`{
  "a9t": {
    "url": "https://api.a9t.io/mcp",
    "headers": {
      "A9T_TOKEN": "<YOUR_TOKEN>"
    }
  }
}`}
          </CodeBlock>
          <p className="text-xs text-muted-foreground">
            The server validates the token signature and checks token revocation status before allowing MCP tool calls.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Security notes</CardTitle>
          <CardDescription className="text-xs">Treat this token exactly like a production API secret.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Never commit tokens to Git or share them in screenshots.</li>
            <li>Rotate tokens regularly, especially after team or environment changes.</li>
            <li>Use separate tokens for development, staging, and production.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

