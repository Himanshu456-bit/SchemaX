import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, DatabaseZap, Palette, Terminal, Bot } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight font-headline text-primary">About SchemaX</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              A generative AI-powered SQL editor built for speed and collaboration.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>How We Made It</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                SchemaX is a testament to the power of human-AI collaboration. This application was built entirely within Firebase Studio, where a developer guided a highly capable AI coding partner to write, refactor, and design every component.
              </p>
              <p>
                Every feature, from the AI-powered query generation to the dynamic, theme-aware UI, was developed through a conversational process. The AI assistant handled the implementation details, allowing the developer to focus on the overall vision and user experience. This iterative loop of idea and execution is what makes SchemaX possible.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why It's Better</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="list-none space-y-6">
                  <li className="flex items-start gap-4">
                    <Bot className="h-8 w-8 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">AI-Powered Querying with SchemAI</h3>
                      <p className="text-muted-foreground">
                        Translate natural language into SQL effortlessly. Just tell SchemAI what you need—"show all customers from California"—and it will write and run the query for you instantly.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <DatabaseZap className="h-8 w-8 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">Instant Mock Backend</h3>
                      <p className="text-muted-foreground">
                        No setup required. SchemaX runs a mock MySQL engine in your browser, allowing you to create and manage tables instantly. All data is persisted in local storage.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Palette className="h-8 w-8 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">Dynamic Theming</h3>
                      <p className="text-muted-foreground">
                        Switch between a sleek, high-contrast light mode and a Tron-inspired dark mode. The entire UI adapts for a seamless, theme-aware experience.
                      </p>
                    </div>
                  </li>
                   <li className="flex items-start gap-4">
                    <Terminal className="h-8 w-8 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">Immersive Interface</h3>
                      <p className="text-muted-foreground">
                        From the HUD boot sequence to the focused chat interface that blurs the background, SchemaX provides a high-tech environment for your work.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Cpu className="h-8 w-8 shrink-0 mt-1 text-primary" />
                    <div>
                      <h3 className="font-semibold">Modern Tech Stack</h3>
                      <p className="text-muted-foreground">
                        Built with Next.js, React, and Tailwind CSS, and using ShadCN for UI components and Genkit for AI, SchemaX is fast, reliable, and built on a cutting-edge foundation.
                      </p>
                    </div>
                  </li>
                </ul>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Created By</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <div>
                <p className="font-semibold text-foreground">Himanshu Bhardwaj</p>
                <a href="mailto:himanshu070906@gmail.com" className="text-sm text-muted-foreground hover:underline">
                  himanshu070906@gmail.com
                </a>
              </div>
              <div className="ml-auto">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 16 16"
                  xmlns="http://www.w3.org/2000/svg"
                  className="fill-destructive"
                  shapeRendering="crispEdges"
                >
                  <path d="M4,1 L3,1 L3,2 L2,2 L2,3 L1,3 L1,4 L0,4 L0,8 L1,8 L1,9 L2,9 L2,10 L3,10 L3,11 L4,11 L4,12 L5,12 L5,13 L6,13 L6,14 L7,14 L7,15 L9,15 L9,14 L10,14 L10,13 L11,13 L11,12 L12,12 L12,11 L13,11 L13,10 L14,10 L14,9 L15,9 L15,8 L16,8 L16,4 L15,4 L15,3 L14,3 L14,2 L13,2 L13,1 L12,1 L12,0 L10,0 L10,1 L9,1 L9,2 L8,2 L8,3 L7,3 L7,2 L6,2 L6,1 L4,1 Z" />
                </svg>
              </div>
            </CardContent>
          </Card>

        </div>
      </main>
    </div>
  );
}
