import type { Metadata } from "next";
import Image from "next/image";
import { Cube, ChartBar, CheckCircle, Warning, GridFour } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react/dist/lib/types";
import StatCallout from "@/components/StatCallout";
import Gallery from "@/components/Gallery";
import Reveal from "@/components/Reveal";
import SectionNav from "@/components/SectionNav";

export const metadata: Metadata = {
  title: "Mini Motors Casing FEA | Shravan Kumar",
  description:
    "Ansys static structural analysis of a solid rocket motor casing at the MATLAB-predicted MEOP, validated against a Lamé thick-wall hand calc to within 2%.",
};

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
    src: "/media/minimotors-fea/casing_probe.png",
    caption: "Von Mises probes at the inner and outer wall, mid-casing",
    width: 1067,
    height: 607,
  },
  {
    src: "/media/minimotors-fea/wedge_stress_joint.png",
    caption: "Stress at the forward closure joint (qualitative, deformation exaggerated)",
    width: 659,
    height: 492,
  },
  {
    src: "/media/minimotors-fea/mesh_section.png",
    caption: "Forward end mesh, section cut: closure, 16-hole pin ring, wall",
    width: 1273,
    height: 560,
  },
  {
    src: "/media/minimotors-fea/casing_mesh.png",
    caption: "Casing mesh, swept hex, 3 elements through the wall",
    width: 1421,
    height: 639,
  },
  {
    src: "/media/minimotors-fea/probe_values.png",
    caption: "Probe readout from Ansys",
    width: 559,
    height: 77,
  },
];

const pageSections = [
  { id: "what", label: "What I checked" },
  { id: "model", label: "The model" },
  { id: "validation", label: "Hand-calc check" },
  { id: "joint", label: "Closure joint" },
  { id: "gallery", label: "Mesh and results" },
  { id: "limits", label: "Limitations" },
];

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
            Project 04 &middot; GTXR Mini Motors &middot; December 2026
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            Mini Motors Casing FEA
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
            A static structural analysis of a solid rocket motor casing in
            Ansys, loaded at the maximum expected operating pressure from my
            MATLAB ballistics sim. The FEA lands within 2% of a Lamé
            thick-wall hand calc, and the wall has a yield safety factor of
            8.2.
          </p>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            A solo project, done with guidance and help from the Mini Motors
            program at Georgia Tech Experimental Rocketry (GTXR).
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-border bg-surface/40">
          <Image
            src="/media/minimotors-fea/casing_probe.png"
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
            { value: "586.8 psi", label: "MEOP from ballistics sim" },
            { value: "<2%", label: "FEA vs. hand calc" },
            { value: "8.2", label: "Yield safety factor, wall" },
            { value: "~78K", label: "Nodes" },
          ]}
        />
      </Reveal>

      <div className="mt-4 flex flex-wrap gap-2">
        {["Ansys Mechanical", "Static Structural", "MATLAB", "Hand-Calc Validation", "Solid Rocket Motors"].map(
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

      {/* What I checked */}
      <Reveal>
        <section id="what" className="mt-16 max-w-2xl">
          <SectionLabel n="01" title="What I checked" />
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
            <p>
              The question was simple: does the casing hold at the highest
              pressure the motor is expected to see? I took the MEOP straight
              out of the MATLAB ballistics sim, 586.8 psi, subtracted ambient
              to get the gauge pressure the wall actually feels, and applied
              572.4 psig to the inside of the casing.
            </p>
            <p>
              Before trusting any number out of Ansys, I wanted it to match
              something I could work out by hand. A plain cylinder under
              internal pressure has a closed-form answer from Lamé&apos;s
              thick-wall equations, so I probed the wall well away from either
              end, where the geometry is just a tube, and compared.
            </p>
          </div>
        </section>
      </Reveal>

      {/* Model */}
      <Reveal>
        <section id="model" className="mt-16">
          <SectionLabel n="02" title="The model" Icon={Cube} />
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start">
            <div>
              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                The forward closure is pinned to the casing through 16 holes
                around the circumference, so the geometry repeats every
                22.5°. I cut a wedge midway between pin holes so the slice
                holds exactly one hole, and put frictionless supports on the
                cut faces to stand in for the rest of the ring. That kept a
                3-element-through-wall mesh under the student license node
                limit.
              </p>
              <div className="mt-6 overflow-hidden rounded-lg border border-border">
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
            </div>
            <div className="overflow-hidden rounded-lg border border-border bg-surface/40">
              <Image
                src="/media/minimotors-fea/wedge_geometry.png"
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
          <SectionLabel n="03" title="Hand-calc check" Icon={CheckCircle} />
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Von Mises stress at the inner and outer wall, mid-casing. The hand
            calc combines the Lamé hoop and radial stresses with the
            closed-end axial stress. Both probes come in within 2%, and the
            peak wall stress gives a safety factor of 8.2 against the 35 ksi
            yield of 6061-T6.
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
        </section>
      </Reveal>

      {/* Joint */}
      <Reveal>
        <section id="joint" className="mt-16">
          <SectionLabel n="04" title="Where the stress actually goes" Icon={ChartBar} />
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
            <div className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
              <p>
                The plain wall is not where the casing is most stressed. The
                pressure pushing on the forward closure adds up to roughly
                5,500 lbf of axial thrust, and all of it has to pass into the
                casing at the joint. That is where the stress peaks.
              </p>
              <p>
                I&apos;m treating this plot as qualitative only. The pins and
                pin rings were not modeled, so the peak value at the joint is
                not a number I would design to. It does show me where the
                next, more detailed model needs to focus.
              </p>
            </div>
            <div className="overflow-hidden rounded-lg border border-border bg-surface/40">
              <Image
                src="/media/minimotors-fea/wedge_stress_joint.png"
                alt="Von Mises stress at the forward closure joint, with the maximum at the pin hole region"
                width={659}
                height={492}
                className="w-full object-contain"
              />
              <p className="border-t border-border px-3 py-2 font-mono text-[11px] text-muted">
                Forward closure joint, deformation exaggerated
              </p>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Gallery */}
      <Reveal>
        <section id="gallery" className="mt-16">
          <SectionLabel n="05" title="Mesh and results" Icon={GridFour} />
          <p className="mt-2 max-w-2xl text-sm text-muted">
            The full-motor mesh before the wedge cut, plus the result plots and
            the raw probe readout from Ansys.
          </p>
          <div className="mt-6">
            <Gallery images={gallery} />
          </div>
        </section>
      </Reveal>

      {/* Limitations */}
      <Reveal>
        <section id="limits" className="mt-16">
          <SectionLabel n="06" title="Limitations and next steps" Icon={Warning} />
          <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
            <p>
              The wall result is the part I trust, because it matches an
              independent hand calc. The joint result is not there yet. To
              get a real number for the closure, the pins and pin rings need
              to be in the model with contact between them, and the mesh
              needs refining around the holes.
            </p>
            <p>
              This was also a static analysis at a single pressure. The
              casing heats up during a burn, and 6061-T6 loses strength as it
              gets hot, so a thermal-structural run is the other thing I would
              want before calling the margin final.
            </p>
          </div>
        </section>
      </Reveal>
    </div>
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
