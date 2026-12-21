import type { Metadata } from "next";
import Image from "next/image";
import { Cube, ChartBar, Calculator, Lightbulb, GridFour, Fire } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react/dist/lib/types";
import StatCallout from "@/components/StatCallout";
import Glance from "@/components/Glance";
import Gallery from "@/components/Gallery";
import Reveal from "@/components/Reveal";
import SectionNav from "@/components/SectionNav";
import TeX from "@/components/TeX";
import ChamberPressureChart from "@/components/ChamberPressureChart";

export const metadata: Metadata = {
  title: "Mini Motors Casing FEA | Shravan Kumar",
  description:
    "Ansys static structural analysis of a solid rocket motor casing at the MATLAB-predicted MEOP, validated against a Lamé thick-wall hand calc to within 2%.",
};

const media = "/media/minimotors-fea";

const glance = [
  {
    label: "Question",
    text: "Does the casing hold at the highest pressure the motor is expected to see, the 586.8 psi MEOP from my MATLAB ballistics sim?",
  },
  {
    label: "Result",
    text: "Von Mises stress in the wall is 4,274 psi inside and 3,302 psi outside, within 2% of a Lamé thick-wall hand calc. That is a yield safety factor of 8.2 for 6061-T6.",
  },
  {
    label: "Open",
    text: "Stress peaks at the forward closure joint, but the pins and pin rings were not modeled, so that peak is qualitative only.",
  },
  {
    label: "Next",
    text: "Model the pins with contact to get a real number at the joint.",
  },
];

const setup = [
  {
    label: "Load",
    value: "572.4 psig internal",
    note: "586.8 psi MEOP from the MATLAB ballistics sim, minus 14.44 psi ambient",
  },
  { label: "Material", value: "6061-T6", note: "35,000 psi minimum yield" },
  { label: "Casing", value: "3.5 in ID, 0.25 in wall" },
  {
    label: "Model",
    value: "22.5° wedge",
    note: "1 of 16 pin holes, frictionless supports on the cut faces",
  },
  {
    label: "Restraint",
    value: "Axial displacement = 0",
    note: "On the forward closure end face",
  },
  {
    label: "Mesh",
    value: "0.1 in quadratic",
    note: "3 elements through the wall, ~78K nodes",
  },
];

const comparison = [
  { location: "Inner wall, mid-casing", fea: "4,274", hand: "4,230", diff: "1.0%" },
  { location: "Outer wall, mid-casing", fea: "3,302", hand: "3,240", diff: "1.9%" },
];

const gallery = [
  {
    src: `${media}/casing_probe.png`,
    caption: "Von Mises probes at the inner and outer wall, mid-casing",
    width: 1067,
    height: 607,
  },
  {
    src: `${media}/wedge_stress_joint.png`,
    caption: "Stress at the forward closure joint (qualitative, deformation exaggerated)",
    width: 659,
    height: 492,
  },
  {
    src: `${media}/mesh_section.png`,
    caption: "Forward end mesh, section cut: closure, 16-hole pin ring, wall",
    width: 1273,
    height: 560,
  },
  {
    src: `${media}/casing_mesh.png`,
    caption: "Casing mesh, swept hex, 3 elements through the wall",
    width: 1421,
    height: 639,
  },
  {
    src: `${media}/probe_values.png`,
    caption: "Probe readout from Ansys",
    width: 559,
    height: 77,
  },
];

const simInputs = [
  { label: "Propellant", value: "Oxamide, empirical constants" },
  { label: "c*", value: "4,985 ft/s" },
  { label: "Burn rate a, n", value: "0.0385, 0.233" },
  { label: "Density", value: "0.0018 slug/in³" },
  { label: "Grains", value: "9 × 6 in long" },
  { label: "Grain OD / core", value: "3.239 in / 1.8 in" },
  { label: "Throat diameter", value: "1.2 in" },
  { label: "Time step", value: "1 ms" },
];

const simSteps: { title: string; note: string; math?: string[] }[] = [
  {
    title: "Burn area",
    note: "Each grain burns on its core and both ends, so the burning surface is the core cylinder plus two annular faces, times nine grains.",
    math: [
      String.raw`A_b = N\left[\pi\, d\, L + 2\cdot\frac{\pi}{4}\left(D^2 - d^2\right)\right]`,
    ],
  },
  {
    title: "Kn",
    note: "The ratio of burning area to throat area sets the pressure.",
    math: [String.raw`K_n = \frac{A_b}{A_t}, \qquad A_t = \frac{\pi}{4}\,(1.2)^2 = 1.131\ \text{in}^2`],
  },
  {
    title: "Chamber pressure",
    note: "Gas made by the burning propellant has to equal gas leaving through the throat. With the burn rate law r = aPⁿ, that balance solves directly for pressure.",
    math: [
      String.raw`\rho\, A_b\, a P_c^{\,n} = \frac{P_c A_t}{c^*} \;\;\Rightarrow\;\; P_c = \left(K_n\, \rho\, a\, c^*\right)^{\frac{1}{1-n}}`,
    ],
  },
  {
    title: "Regress the grain",
    note: "Over each time step the core opens up and each grain gets shorter, both at twice the burn rate since two surfaces recede.",
    math: [
      String.raw`r = a P_c^{\,n}, \qquad d \leftarrow d + 2\,r\,\Delta t, \qquad L \leftarrow L - 2\,r\,\Delta t`,
    ],
  },
  {
    title: "Take the peak",
    note: "The loop runs until the core reaches the grain OD, 4.26 s of burn. Kn climbs from 361 to 385 as the core grows, then falls to 369 as the grains get shorter and the end faces shrink, and pressure follows it. The peak is the MEOP. Taking off ambient gives the gauge pressure the casing wall carries.",
    math: [
      String.raw`\text{MEOP} = \max_t P_c = 586.8\ \text{psi} \ \text{ at } t = 2.37\ \text{s}`,
      String.raw`p = 586.8 - 14.44 = 572.4\ \text{psig}`,
    ],
  },
];

const openItems = [
  "Add the pins and pin rings with contact, and refine the mesh around the holes, to get a design number at the closure joint.",
  "Run a thermal-structural case, since the casing heats up during the burn and 6061-T6 loses strength as it gets hot. The sim already exports Bartz heat transfer coefficients and recovery temperatures along the nozzle for this.",
  "Swap the static load for the full pressure-time curve the sim exports, in a transient structural run.",
];

const pageSections = [
  { id: "ballistics", label: "Ballistics sim" },
  { id: "model", label: "The model" },
  { id: "validation", label: "Hand-calc check" },
  { id: "joint", label: "Closure joint" },
  { id: "gallery", label: "Mesh and results" },
  { id: "limits", label: "Open items" },
];

const lead = "mt-2 max-w-2xl text-sm leading-relaxed text-muted";

export default function MiniMotorsFeaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionNav sections={pageSections} />
      <div className="relative grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
          />
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            Project 01 &middot; December 2026 &middot; GTXR Mini Motors
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            Mini Motors Casing FEA
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
            A static structural analysis in Ansys of a solid rocket motor
            casing at its maximum expected operating pressure.
          </p>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            A solo project, done with guidance and help from the Mini Motors
            program at Georgia Tech Experimental Rocketry (GTXR).
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-border bg-surface/40">
          <Image
            src={`${media}/casing_probe.png`}
            alt="Ansys von Mises stress plot of the casing wall with probes reading 4,274 psi on the inner wall and 3,302 psi on the outer wall"
            width={1067}
            height={607}
            priority
            className="w-full object-contain"
          />
          <p className="border-t border-border px-3 py-2 font-mono text-[11px] text-muted">
            Inner and outer wall probes, mid-casing, at MEOP
          </p>
        </div>
      </div>

      <Reveal className="mt-8">
        <StatCallout
          stats={[
            { value: "586.8psi", label: "MEOP from ballistics sim" },
            { value: "<2%", label: "FEA vs. hand calc" },
            { value: "8.2", label: "Yield safety factor, wall" },
            { value: "~78K", label: "Nodes" },
          ]}
        />
      </Reveal>

      <div className="mt-4 flex flex-wrap gap-2">
        {["Ansys Mechanical", "Static Structural", "MATLAB", "Hand calcs", "Solid rocket motors"].map(
          (tag) => (
            <span
              key={tag}
              className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted"
            >
              {tag}
            </span>
          ),
        )}
      </div>

      <Glance items={glance} />

      {/* Ballistics sim */}
      <Reveal>
        <section id="ballistics" className="mt-16">
          <SectionLabel n="01" title="Where 586.8 psi comes from" Icon={Fire} />
          <p className={lead}>
            I wrote a ballistics sim in MATLAB that steps the grain burn
            forward 1 ms at a time. The highest chamber pressure it reaches is
            the MEOP I loaded the casing with.
          </p>
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <tbody>
                  {simInputs.map((s, i) => (
                    <tr
                      key={s.label}
                      className={i % 2 === 0 ? "bg-surface/40" : "bg-surface/10"}
                    >
                      <td className="px-4 py-2.5 align-top text-muted">{s.label}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-foreground">
                        {s.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ChamberPressureChart />
          </div>
          <ol className="mt-8 space-y-6">
            {simSteps.map((step, i) => (
              <li key={step.title} className="max-w-3xl">
                <p className="text-sm font-semibold text-foreground">
                  <span className="mr-2 font-mono text-xs text-accent">
                    Step {i + 1}
                  </span>
                  {step.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{step.note}</p>
                {step.math && (
                  <div className="mt-2 space-y-1">
                    {step.math.map((m) => (
                      <TeX key={m} block>
                        {m}
                      </TeX>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      {/* Model */}
      <Reveal>
        <section id="model" className="mt-16">
          <SectionLabel n="02" title="One sixteenth of the motor" Icon={Cube} />
          <p className={lead}>
            The closure is pinned through 16 holes, so I modeled a 22.5° wedge
            holding one hole, with frictionless supports on the cut faces.
            That kept the mesh under the student license node limit.
          </p>
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start">
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <tbody>
                  {setup.map((s, i) => (
                    <tr
                      key={s.label}
                      className={i % 2 === 0 ? "bg-surface/40" : "bg-surface/10"}
                    >
                      <td className="px-4 py-2.5 align-top text-muted">{s.label}</td>
                      <td className="px-4 py-2.5 text-right">
                        <span className="font-mono text-foreground">{s.value}</span>
                        {s.note && (
                          <span className="mt-0.5 block text-xs text-muted">{s.note}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="overflow-hidden rounded-lg border border-border bg-surface/40">
              <Image
                src={`${media}/wedge_geometry.png`}
                alt="The 22.5 degree wedge model: casing wall in orange, casing extension in green, forward closure in gray"
                width={264}
                height={369}
                className="mx-auto w-full max-w-[264px] object-contain"
              />
              <p className="border-t border-border px-3 py-2 font-mono text-[11px] text-muted">
                Wall (orange), casing extension (green), forward closure (gray)
              </p>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Validation */}
      <Reveal>
        <section id="validation" className="mt-16">
          <SectionLabel n="03" title="Hand calc agrees within 2%" Icon={Calculator} />
          <p className={lead}>
            Away from the ends the casing is just a tube, so I checked von
            Mises stress there against Lamé&apos;s thick-wall equations with
            closed-end axial stress.
          </p>
          <div className="mt-6 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[28rem] text-sm">
              <thead className="bg-surface">
                <tr className="border-b border-border">
                  <th className="px-4 py-2 text-left font-mono text-xs text-muted">Location</th>
                  <th className="px-4 py-2 text-right font-mono text-xs text-muted">Ansys (psi)</th>
                  <th className="px-4 py-2 text-right font-mono text-xs text-muted">Hand calc (psi)</th>
                  <th className="px-4 py-2 text-right font-mono text-xs text-muted">Difference</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((r, i) => (
                  <tr
                    key={r.location}
                    className={i % 2 === 0 ? "bg-surface/40" : "bg-surface/10"}
                  >
                    <td className="px-4 py-2.5 text-muted">{r.location}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-foreground">{r.fea}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-foreground">{r.hand}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-accent">{r.diff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <HandCalc />
        </section>
      </Reveal>

      {/* Joint */}
      <Reveal>
        <section id="joint" className="mt-16">
          <SectionLabel n="04" title="Stress peaks at the closure joint" Icon={ChartBar} />
          <p className={lead}>
            About 5,500 lbf of pressure thrust on the closure passes into the
            casing at the joint. The pins were not modeled, so this plot is
            qualitative only.
          </p>
          <div className="mt-6 max-w-2xl overflow-hidden rounded-lg border border-border bg-surface/40">
            <Image
              src={`${media}/wedge_stress_joint.png`}
              alt="Von Mises stress at the forward closure joint, with the maximum at the pin hole region"
              width={659}
              height={492}
              className="w-full object-contain"
            />
            <p className="border-t border-border px-3 py-2 font-mono text-[11px] text-muted">
              Forward closure joint, deformation exaggerated
            </p>
          </div>
        </section>
      </Reveal>

      {/* Gallery */}
      <Reveal>
        <section id="gallery" className="mt-16">
          <SectionLabel n="05" title="Mesh and results" Icon={GridFour} />
          <div className="mt-6">
            <Gallery images={gallery} />
          </div>
        </section>
      </Reveal>

      {/* Open items */}
      <Reveal>
        <section id="limits" className="mt-16 max-w-2xl">
          <SectionLabel n="06" title="What would tighten these results" Icon={Lightbulb} />
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
            {openItems.map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden className="select-none text-accent">
                  &rarr;
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </Reveal>
    </div>
  );
}

const handCalcSteps: { title: string; note?: string; math: string[] }[] = [
  {
    title: "Geometry and load",
    note: "3.5 in ID and 0.25 in wall give the inner and outer radii. The load is the gauge pressure.",
    math: [
      String.raw`r_i = 1.75\ \text{in}, \quad r_o = 2.00\ \text{in}, \quad p = 572.4\ \text{psi}`,
      String.raw`r_o^2 - r_i^2 = 4.000 - 3.0625 = 0.9375\ \text{in}^2`,
    ],
  },
  {
    title: "Hoop stress",
    math: [
      String.raw`\sigma_\theta(r) = \frac{p\,r_i^2}{r_o^2 - r_i^2}\left(1 + \frac{r_o^2}{r^2}\right)`,
      String.raw`\sigma_{\theta,i} = p\,\frac{r_o^2 + r_i^2}{r_o^2 - r_i^2} = 572.4 \cdot \frac{7.0625}{0.9375} = 4{,}312\ \text{psi}`,
      String.raw`\sigma_{\theta,o} = \frac{2\,p\,r_i^2}{r_o^2 - r_i^2} = \frac{2 \cdot 572.4 \cdot 3.0625}{0.9375} = 3{,}740\ \text{psi}`,
    ],
  },
  {
    title: "Radial stress",
    note: "Equal to the pressure on the inside, zero on the free outer surface.",
    math: [
      String.raw`\sigma_r(r) = \frac{p\,r_i^2}{r_o^2 - r_i^2}\left(1 - \frac{r_o^2}{r^2}\right)`,
      String.raw`\sigma_{r,i} = -p = -572.4\ \text{psi}, \qquad \sigma_{r,o} = 0`,
    ],
  },
  {
    title: "Axial stress (closed ends)",
    note: "Pressure on the closures pulls the casing along its length, uniform through the wall.",
    math: [
      String.raw`\sigma_z = \frac{p\,r_i^2}{r_o^2 - r_i^2} = \frac{572.4 \cdot 3.0625}{0.9375} = 1{,}870\ \text{psi}`,
    ],
  },
  {
    title: "Von Mises stress",
    math: [
      String.raw`\sigma_{vm} = \sqrt{\tfrac{1}{2}\left[(\sigma_\theta - \sigma_r)^2 + (\sigma_r - \sigma_z)^2 + (\sigma_z - \sigma_\theta)^2\right]}`,
      String.raw`\sigma_{vm,i} = \sqrt{\tfrac{1}{2}\left[(4{,}884)^2 + (-2{,}442)^2 + (-2{,}442)^2\right]} = 4{,}230\ \text{psi}`,
      String.raw`\sigma_{vm,o} = \sqrt{\tfrac{1}{2}\left[(3{,}740)^2 + (-1{,}870)^2 + (-1{,}870)^2\right]} \approx 3{,}240\ \text{psi}`,
    ],
  },
  {
    title: "Safety factor",
    note: "Against the highest wall stress from the FEA, at the inner surface.",
    math: [
      String.raw`SF = \frac{\sigma_y}{\sigma_{vm,\max}} = \frac{35{,}000}{4{,}274} = 8.2`,
    ],
  },
];

function HandCalc() {
  return (
    <details className="group mt-6 rounded-lg border border-border bg-surface/40">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-mono text-xs uppercase tracking-widest text-accent">
        Walk through the hand calc
        <span aria-hidden className="text-muted transition-transform group-open:rotate-90">
          &rarr;
        </span>
      </summary>
      <ol className="space-y-6 border-t border-border px-4 py-5 sm:px-6">
        {handCalcSteps.map((step, i) => (
          <li key={step.title}>
            <p className="text-sm font-semibold text-foreground">
              <span className="mr-2 font-mono text-xs text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              {step.title}
            </p>
            {step.note && <p className="mt-1 text-sm text-muted">{step.note}</p>}
            <div className="mt-2 space-y-1">
              {step.math.map((m) => (
                <TeX key={m} block>
                  {m}
                </TeX>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}

function SectionLabel({
  n,
  title,
  Icon,
}: {
  n: string;
  title: string;
  Icon?: PhosphorIcon;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs text-accent">{n}</span>
      {Icon && <Icon size={16} weight="regular" className="text-muted" />}
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
    </div>
  );
}
