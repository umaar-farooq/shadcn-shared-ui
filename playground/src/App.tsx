import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Info, Moon, Sun } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  Kbd,
  Label,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Slider,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@shared/ui"

// Same values as src/styles/themes/*.css: [light, dark, foreground]
const PRESETS: Record<string, [string, string, string] | null> = {
  neutral: null,
  blue: ["oklch(0.546 0.245 262.881)", "oklch(0.623 0.214 259.815)", "oklch(0.985 0 0)"],
  violet: ["oklch(0.541 0.281 293.009)", "oklch(0.606 0.25 292.717)", "oklch(0.985 0 0)"],
  green: ["oklch(0.627 0.194 149.214)", "oklch(0.723 0.219 149.579)", "oklch(0.985 0 0)"],
  emerald: ["oklch(0.596 0.145 163.225)", "oklch(0.696 0.17 162.48)", "oklch(0.985 0 0)"],
  teal: ["oklch(0.6 0.118 184.704)", "oklch(0.704 0.14 182.503)", "oklch(0.985 0 0)"],
  rose: ["oklch(0.586 0.253 17.585)", "oklch(0.645 0.246 16.439)", "oklch(0.985 0 0)"],
  orange: ["oklch(0.646 0.222 41.116)", "oklch(0.705 0.213 47.604)", "oklch(0.985 0 0)"],
  amber: ["oklch(0.666 0.179 58.318)", "oklch(0.769 0.188 70.08)", "oklch(0.205 0 0)"],
}

function brandCss(light: string, dark: string, foreground: string) {
  return `:root {\n  --brand: ${light};\n  --brand-foreground: ${foreground};\n}\n\n.dark {\n  --brand: ${dark};\n  --brand-foreground: ${foreground};\n}`
}

function foregroundFor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.6 ? "oklch(0.205 0 0)" : "oklch(0.985 0 0)"
}

export function App() {
  const [dark, setDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches)
  const [preset, setPreset] = useState("neutral")
  const [custom, setCustom] = useState<string | null>(null)
  const [progress, setProgress] = useState(35)
  const [volume, setVolume] = useState([60])
  const [price, setPrice] = useState([1000000, 2500000])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  // Exactly what a project would paste into its CSS after importing @shared/ui/styles.css.
  const override = custom
    ? brandCss(custom, custom, foregroundFor(custom))
    : PRESETS[preset]
      ? brandCss(...PRESETS[preset]!)
      : ""

  useEffect(() => {
    let style = document.getElementById("brand-override") as HTMLStyleElement | null
    if (!style) {
      style = document.createElement("style")
      style.id = "brand-override"
      document.head.appendChild(style)
    }
    style.textContent = override
  }, [override])

  return (
    <TooltipProvider>
      <div className="mx-auto max-w-5xl space-y-8 p-6 md:p-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">@shared/ui playground</h1>
            <p className="text-muted-foreground text-sm">
              Change the brand colour; every component follows.
            </p>
          </div>
          <Button variant="outline" size="icon" onClick={() => setDark((d) => !d)} aria-label="Toggle dark mode">
            {dark ? <Sun /> : <Moon />}
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Theme</CardTitle>
            <CardDescription>Pick a preset or any colour. The CSS below is what you put in your app.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {Object.keys(PRESETS).map((name) => (
                <Button
                  key={name}
                  size="sm"
                  variant={preset === name && !custom ? "default" : "outline"}
                  onClick={() => {
                    setPreset(name)
                    setCustom(null)
                  }}
                >
                  {name}
                </Button>
              ))}
              <Separator orientation="vertical" className="mx-1 h-6" />
              <Label htmlFor="custom" className="text-muted-foreground">
                Custom
              </Label>
              <input
                id="custom"
                type="color"
                className="h-8 w-10 cursor-pointer rounded-md border bg-transparent p-0.5"
                value={custom ?? "#3b82f6"}
                onChange={(e) => setCustom(e.target.value)}
              />
            </div>
            <pre className="bg-muted text-muted-foreground overflow-x-auto rounded-md p-3 text-xs">
              {override || "/* default neutral brand: nothing to add */"}
            </pre>
          </CardContent>
        </Card>

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Buttons and badges</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button>Default</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="link">Link</Button>
                <Button variant="destructive">Destructive</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="destructive">Destructive</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Info /> Hover me
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Tooltips use the popover tokens.</TooltipContent>
                </Tooltip>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Menu
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Profile</DropdownMenuItem>
                    <DropdownMenuItem>Billing</DropdownMenuItem>
                    <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">Open dialog</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Shared dialog</DialogTitle>
                      <DialogDescription>Same component in every app, only the colour differs.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button>Confirm</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <Kbd>⌘K</Kbd>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Form controls</CardTitle>
              <CardDescription>Focus rings and checked states use the brand colour.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" />
              </div>
              <div className="grid gap-2">
                <Label>Plan</Label>
                <Select defaultValue="pro">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="pro">Pro</SelectItem>
                    <SelectItem value="team">Team</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Checkbox id="terms" defaultChecked />
                  <Label htmlFor="terms">Accept terms</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch id="notify" defaultChecked />
                  <Label htmlFor="notify">Notify me</Label>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Progress</span>
                  <span className="text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} />
                <div className="flex gap-2">
                  <Button size="xs" variant="outline" onClick={() => setProgress((p) => Math.max(0, p - 10))}>
                    −10
                  </Button>
                  <Button size="xs" variant="outline" onClick={() => setProgress((p) => Math.min(100, p + 10))}>
                    +10
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <Label htmlFor="volume">Volume</Label>
                  <span className="text-muted-foreground">{volume[0]}</span>
                </div>
                <Slider id="volume" value={volume} onValueChange={setVolume} max={100} step={1} />
                <Slider defaultValue={[20, 80]} max={100} step={5} aria-label="Range" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Price</span>
                  <span className="text-muted-foreground">
                    PKR {price[0].toLocaleString("en-US")} – {price[1].toLocaleString("en-US")}
                  </span>
                </div>
                <Slider
                  value={price}
                  onValueChange={setPrice}
                  min={500000}
                  max={3500000}
                  step={50000}
                  thumbLabels={["Minimum price", "Maximum price"]}
                  getAriaValueText={(v) => `PKR ${v.toLocaleString("en-US")}`}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Save changes</Button>
            </CardFooter>
          </Card>
        </section>

        <Tabs defaultValue="table">
          <TabsList>
            <TabsTrigger value="table">Table</TabsTrigger>
            <TabsTrigger value="alert">Alert</TabsTrigger>
            <TabsTrigger value="loading">Loading</TabsTrigger>
            <TabsTrigger value="carousel">Carousel</TabsTrigger>
          </TabsList>
          <TabsContent value="table">
            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      ["AR", "Ada", "Owner", "Active"],
                      ["LT", "Lin", "Editor", "Invited"],
                      ["MK", "Max", "Viewer", "Active"],
                    ].map(([initials, name, role, status]) => (
                      <TableRow key={name}>
                        <TableCell className="flex items-center gap-2">
                          <Avatar className="size-7">
                            <AvatarFallback>{initials}</AvatarFallback>
                          </Avatar>
                          {name}
                        </TableCell>
                        <TableCell>{role}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant={status === "Active" ? "default" : "secondary"}>{status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="alert">
            <Alert>
              <Info />
              <AlertTitle>Heads up</AlertTitle>
              <AlertDescription>Alerts, cards and popovers share the surface tokens, so they stay neutral.</AlertDescription>
            </Alert>
          </TabsContent>
          <TabsContent value="loading">
            <Card>
              <CardContent className="space-y-3 pt-6">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="carousel">
            <div className="px-12 py-4">
              <Carousel opts={{ align: "start", loop: true }}>
                <CarouselContent>
                  {Array.from({ length: 6 }, (_, i) => (
                    <CarouselItem key={i} className="basis-1/2 md:basis-1/3">
                      <Card>
                        <CardContent className="flex aspect-square items-center justify-center p-6">
                          <span className="text-3xl font-semibold">{i + 1}</span>
                        </CardContent>
                      </Card>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
            </div>
            <div className="px-12 py-4">
              <Carousel>
                <CarouselContent>
                  {["Road", "Gravel", "Mountain"].map((bike) => (
                    <CarouselItem key={bike}>
                      <Card>
                        <CardContent className="flex h-32 items-center justify-center p-6">
                          <span className="text-xl font-semibold">{bike} bike</span>
                        </CardContent>
                      </Card>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious aria-label="Previous bike">
                  <ChevronLeft />
                </CarouselPrevious>
                <CarouselNext aria-label="Next bike">
                  <ChevronRight />
                </CarouselNext>
              </Carousel>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  )
}
