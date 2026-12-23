import { useState } from "react";
import type { State } from "@/lib/owner";
import { allCategories, links } from "@/lib/categories";
import { choices, sections, suggest } from "@/lib/illustrations";
import Appliance from "../appliance";

export default function CategoryManager({
  data,
  busy,
  send,
}: {
  data: State;
  busy: boolean;
  send: (a: Record<string, unknown>) => Promise<void>;
}) {
  const list = allCategories(data).sort((a, b) => a.name.localeCompare(b.name));
  const [slug, select] = useState(""),
    [icon, pick] = useState("");
  const c = list.find((x) => x.slug === slug);
  const { brands, models } = links(data, slug);
  const custom = data.custom?.some((x) => x.slug === slug);
  return (
    <details className="manageCategories">
      <summary>Manage categories · {list.length}</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!c) return;
          const f = new FormData(e.currentTarget);
          if (
            (brands || models) &&
            !confirm(
              "Update " +
                c.name +
                " across " +
                brands +
                " brand links and " +
                models +
                " product models? The page URL will stay the same.",
            )
          )
            return;
          void send({
            action: "category",
            slug,
            icon,
            name: f.get("name"),
            group: f.get("group"),
          });
        }}
      >
        <label>
          Category to manage
          <select
            value={c ? slug : ""}
            onChange={(e) => {
              const next = list.find((x) => x.slug === e.target.value);
              select(e.target.value);
              pick(next?.icon || suggest(next?.name || "").icon);
            }}
          >
            <option value="">Choose a category</option>
            {list.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        {c && (
          <fieldset key={slug} disabled={busy}>
            <label>
              Category title
              <input
                required
                minLength={2}
                maxLength={50}
                name="name"
                defaultValue={c.name}
              />
            </label>
            <label>
              Category group
              <select name="group" defaultValue={c.group}>
                {sections.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Category illustration
              <select
                value={icon}
                required
                onChange={(e) => pick(e.target.value)}
              >
                {choices.map((x) => (
                  <option value={x.id} key={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="iconSample">
              <Appliance slug={icon} />
              <span>
                {brands} brand links · {models} models
              </span>
            </div>
            <p>
              {!custom
                ? "Built-in category. Its page stays available."
                : brands || models
                  ? "Uncheck this category on linked brands and move its models before removal."
                  : "This category has no links. Removing it will retire its page."}
            </p>
            <div className="row">
              <button className="primary">
                {busy ? "Saving…" : "Save category"}
              </button>
              {custom && (
                <button
                  className="danger"
                  type="button"
                  disabled={!!(brands || models)}
                  onClick={() => {
                    if (
                      confirm(
                        "Remove " +
                          c.name +
                          " permanently? This cannot be undone here.",
                      )
                    )
                      void send({ action: "removeCategory", slug });
                  }}
                >
                  Remove category
                </button>
              )}
            </div>
          </fieldset>
        )}
      </form>
    </details>
  );
}
