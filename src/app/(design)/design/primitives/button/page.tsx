import { ArrowRight, Bell, Download, RefreshCw, Trash2, X } from "lucide-react";
import { Button } from "@/components/system/button";
import { PageHeader, Section, Preview, Code, Table, Mono, Rule, BestPractices } from "../../_components/docs";

export const metadata = { title: "Button" };

export default function ButtonPage() {
  return (
    <>
      <PageHeader
        title="Button"
        lead="Everything below is the real Button, the same import the funnel uses. Change the component and this page changes with it."
      />

      <Section
        title="Variants"
        note="Five variants: default (primary), secondary, outline, ghost and link. Primary is for the one main action on a screen. Ghost and link are shown under In the dashboard."
      >
        <Preview>
          <Button>Get my free quote</Button>
          <Button variant="secondary">Back</Button>
          <Button variant="outline">Talk on WhatsApp</Button>
        </Preview>
        <Code>{`import { Button } from "@/components/system/button";

<Button>Get my free quote</Button>
<Button variant="secondary">Back</Button>
<Button variant="outline">Talk on WhatsApp</Button>`}</Code>
      </Section>

      <Section title="Sizes" note="Heights come from the control tokens, so they change with density.">
        <Preview>
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
        </Preview>
        <div className="mt-4">
          <Table
            head={["Size", "Landing pages", "Dashboard", "Use"]}
            rows={[
              [<Mono key="a">sm</Mono>, "36px", "36px", "Below the 44px touch minimum. Toolbars and dense rows."],
              [<Mono key="b">default</Mono>, "48px", "44px", "Everything"],
              [<Mono key="c">lg</Mono>, "56px", "48px", "Pairs with the lg input, which is the same height"],
              [<Mono key="d">icon</Mono>, "40px square", "40px square", "An icon-only action"],
              [<Mono key="e">icon-sm</Mono>, "36px square", "36px square", "An icon-only action inside a row or panel header"],
              [<Mono key="f">inline</Mono>, "no box", "no box", "A link-variant button inside a line of text"],
            ]}
          />
        </div>
      </Section>

      <Section title="States">
        <Preview>
          <Button>Default</Button>
          <Button disabled>Disabled</Button>
          <Button>
            Next <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Preview>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-neutral-500">
          Hover darkens the fill to <Mono>--brand-hover</Mono> (#AA0909 on the landing pages, zinc-800 in the
          dashboard) rather than dropping opacity, so the button keeps its weight over any background. Focus draws a
          2px ring in <Mono>--selection</Mono>, not red: a red ring on a red button cannot be seen.
        </p>
      </Section>

      <Section
        title="In the dashboard"
        note="Dashboard density: 44px default, 13px semibold, sentence case, no tracking. Two sizes and a variant exist for what a dense app needs."
      >
        <Preview>
          <div className="theme-product flex flex-wrap items-center gap-3">
            <Button size="sm">
              <RefreshCw /> Refresh
            </Button>
            <Button variant="outline" size="sm">
              <Download /> CSV
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Notifications">
              <Bell />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Remove" className="text-muted-foreground hover:text-destructive">
              <Trash2 />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Close" className="text-muted-foreground">
              <X />
            </Button>
            <span className="text-body-sm text-muted-foreground">
              Secret set ·{" "}
              <Button variant="link" size="inline" className="text-body-sm font-normal text-foreground underline">
                Replace
              </Button>
            </span>
          </div>
        </Preview>
        <Code>{`<Button variant="ghost" size="icon-sm" aria-label="Close"><X /></Button>
<Button variant="link" size="inline">Replace</Button>`}</Code>
        <Table
          head={["Addition", "What", "For"]}
          rows={[
            [<Mono key="a">size=&quot;icon-sm&quot;</Mono>, "control-sm square, 36px", "Close, remove, notifications. Inside rows and panel headers, where the 40px icon size would lift the row."],
            [<Mono key="a">variant=&quot;link&quot;</Mono>, "text-primary, underline on hover", "An action that reads as text: Replace, Clear, Mark all read."],
            [<Mono key="a">size=&quot;inline&quot;</Mono>, "no height, no padding", "A link-variant button inside a line of text."],
          ]}
        />
        <Rule>
          These cover what the dashboard needs from a button: a filled Refresh, an outlined CSV
          export, icon buttons and underlined text actions. Each is its own key, so no other variant
          or size picks up their classes and the landing-page buttons stay as they are.
        </Rule>
      </Section>

      <Section title="On the hero">
        <Preview dark>
          <Button>Check availability</Button>
          <Button variant="secondary">Back</Button>
        </Preview>
      </Section>

      <Section title="The label">
        <Rule>
          <strong>Landing pages: 12px, bold, uppercase, -0.2px tracking. Dashboard: 13px, semibold, sentence case, no
          tracking.</strong> Four tokens set it, <Mono>--button-size</Mono>, <Mono>--button-weight</Mono>,{" "}
          <Mono>--button-case</Mono> and <Mono>--button-tracking</Mono>, so the same Button speaks differently in each
          density. If you touch the button, check what it computes to in the browser.
        </Rule>
      </Section>

      <BestPractices
        when={[
          "Use a button for something that happens, submitting the quote, advancing a step. Use <code>asChild</code> with an <code>&lt;a&gt;</code> for anything that changes the URL.",
          "Primary is the commitment. Outline is the low-friction alternative next to it (&ldquo;Talk on WhatsApp&rdquo;). Secondary is for going backwards.",
          "Never two primaries in a row. If both options are red, neither is the call to action.",
        ]}
        behavior={[
          "Hover darkens the fill to <code>--brand-hover</code> rather than dropping opacity, so the button holds its weight over the photo in the hero.",
          "Disable only when the action is genuinely impossible right now, an incomplete step, a submit already in flight. A disabled button with no explanation reads as broken.",
          "During submit the label swaps to a spinner plus &ldquo;Submitting…&rdquo; instead of the button disappearing, so the layout does not jump.",
          "Do not hand-roll one. An <code>&lt;a&gt;</code> with copied classes drifts from the real button as soon as a token changes. Use <code>asChild</code> instead.",
        ]}
        content={[
          "Name what happens: <code>Get My Free Quote</code>, <code>Check Availability</code>. Not <code>Submit</code>, not <code>Continue</code> where something more specific is true.",
          "On the landing pages labels render uppercase from the style, so write them in normal case in the JSX: <code>text-transform</code> is presentation, not content.",
          "Keep them short. In 12px uppercase, a long label stops reading as a button and starts reading as a sentence.",
        ]}
        accessibility={[
          "Focus draws a 2px ring in <code>--selection</code>, never red. A red ring on a red button cannot be seen.",
          "An icon-only button needs an <code>aria-label</code> naming the action and its target, &ldquo;Previous reviews&rdquo;, not &ldquo;Previous&rdquo;.",
          "Do not put an <code>aria-label</code> on a button that already has visible text; it overrides the label and the screen reader says something different from what is on screen.",
          "The default is 48px on the landing pages and 44px in the dashboard, both at or over the 44px touch minimum. <code>size=\"sm\"</code> is 36px in both, below it, so keep it off touch-first screens.",
        ]}
      />
    </>
  );
}
