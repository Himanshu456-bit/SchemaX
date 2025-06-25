import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight font-headline text-primary">About SchemaX</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              An AI-powered SQL editor built for speed and collaboration.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>How We Made It</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                SchemaX is a testament to the power of human-AI collaboration. This application was built using Firebase Studio, where an AI coding partner assisted in writing, refactoring, and debugging the code. 
              </p>
              <p>
                The entire user interface, from the responsive panels to the themed components, was generated based on conversational requests. The mock SQL engine, which cleverly parses and executes queries in the browser, was also developed iteratively with AI assistance.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why It's Better</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="list-none space-y-4">
                  <li className="flex items-start gap-4">
                    <Icons.logo className="h-6 w-6 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">Instant Mock Backend</h3>
                      <p className="text-muted-foreground">
                        No need to set up a database. SchemaX runs a mock MySQL engine directly in your browser, allowing you to create, query, and manage tables instantly. All your data is saved to local storage.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Icons.logo className="h-6 w-6 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">Seamless Theming</h3>
                      <p className="text-muted-foreground">
                        With a sleek, Tron-inspired dark mode and a clean, high-contrast light mode, the editor is designed to be both functional and beautiful.
                      </p>
                    </div>
                  </li>
                   <li className="flex items-start gap-4">
                    <Icons.logo className="h-6 w-6 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">Modern Tech Stack</h3>
                      <p className="text-muted-foreground">
                        Leveraging Next.js for server components, React for interactivity, Tailwind CSS for styling, and ShadCN for UI components, SchemaX is fast, reliable, and built on a cutting-edge foundation.
                      </p>
                    </div>
                  </li>
                </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
