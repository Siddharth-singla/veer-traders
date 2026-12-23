"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Plus, Search, Package, Store, LogOut } from "lucide-react";
import { sections, choices, suggest } from "@/lib/illustrations";
import Appliance from "../appliance";
import { allCategories } from "@/lib/categories";
import CategoryManager from "./categories";
import type { State, Brand, Item } from "@/lib/owner";
function photo(p: Item, version: number) {
  return p.photo === "upload"
    ? "/api/images/" + p.id + "?v=" + version
    : p.photo
      ? "/images/" + p.photo
      : "";
}
export default function Dashboard({ initial }: { initial: State }) {
  useEffect(() => {
    const verify = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/owner", { cache: "no-store" });
        if (r.status === 401) window.location.replace("/sign-in");
      } catch {
        /* Check again on focus. */
      }
    };
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    const timer = setInterval(verify, 30000);
    window.addEventListener("focus", verify);
    window.addEventListener("pageshow", restore);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", verify);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  const [data, set] = useState(initial),
    [kind, tab] = useState<"product" | "brand">(
      initial.items.length ? "product" : "brand",
    );
  const [query, search] = useState(""),
    [status, filter] = useState(""),
    [pick, pickBrand] = useState("");
  const [busy, wait] = useState(false),
    [err, error] = useState(""),
    [note, notify] = useState("");
  const [row, edit] = useState<Item | Brand>(),
    [name, rename] = useState(""),
    [model, code] = useState(""),
    [description, describe] = useState(""),
    [price, amount] = useState(""),
    [brandId, choose] = useState("");
  const [visible, show] = useState(false),
    [image, upload] = useState(""),
    [clear, remove] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    form = useRef<HTMLFormElement>(null);
  const groups = allCategories(data);
  const [drafts, setDrafts] = useState<
    { name: string; group: string; icon: string }[]
  >([]);
  const [category, setCategory] = useState("");
  const [section, setSection] = useState(""),
    [selectedIcon, setIcon] = useState("");
  const guess = suggest(category),
    icon = selectedIcon || guess.icon,
    group =
      section ||
      guess.group ||
      choices.find((c) => c.id === icon)?.group ||
      "Other";
  function addCategory() {
    const value = category.normalize("NFKC").trim().replace(/\s+/g, " ");
    if (
      value.length < 2 ||
      !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} &()+.,/-]*$/u.test(value)
    )
      return error("Enter a category name using letters or numbers.");
    if (
      [...groups, ...drafts].some(
        (c) => c.name.toLowerCase() === value.toLowerCase(),
      )
    )
      return error("Category already listed. Check it above.");
    if (!icon) return error("Choose an illustration for this category.");
    setDrafts([...drafts, { name: value, group, icon }]);
    setIcon("");
    setSection("");
    setCategory("");
    error("");
  }
  const product = kind === "product";
  const target = data?.brands.find((b) => b.id === brandId);
  const count = (id: string) =>
    data?.items.filter((p) => p.brandId === id).length || 0;
  const linked = row ? count(row.id) : 0;
  const categoryNames = new Map(groups.map((c) => [c.slug, c.name]));
  const brandCategories = (brand: Brand) =>
    [
      ...new Set([
        ...brand.categories,
        ...data.items
          .filter((p) => p.brandId === brand.id && p.visible)
          .map((p) => p.category),
      ]),
    ]
      .map((slug) => categoryNames.get(slug) ?? slug)
      .sort((a, b) => a.localeCompare(b));
  const existing =
    data && row && "brandId" in row ? photo(row, data.version) : "";
  const preview = image || (clear ? "" : existing);
  function open(r?: Item | Brand) {
    form.current?.reset();
    setCategory("");
    setDrafts([]);
    setSection("");
    setIcon("");
    edit(r);
    rename(r?.name || "");
    show(r?.visible || false);
    const p = r && "brandId" in r ? r : null;
    choose(p?.brandId || pick);
    code(p?.model || "");
    describe(p?.description || "");
    amount(p?.price?.toString() || "");
    upload("");
    remove(false);
    error("");
    notify("");
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  async function send(payload: Record<string, unknown>) {
    if (busy) return;
    wait(true);
    error("");
    notify("");
    try {
      const res = await fetch("/api/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          version: payload.action === "logout" ? undefined : data?.version,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401 && data) {
          dialog.current?.close();
          edit(undefined);
          upload("");
          window.location.replace("/sign-in");
        }
        error(json.error || "Could not save this change. Please try again.");
        return;
      }
      if (json.ok) {
        window.location.replace("/sign-in");
        return;
      }
      edit(undefined);
      upload("");
      set(json);
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("veer-catalog");
        channel.postMessage("changed");
        channel.close();
      }
      dialog.current?.close();
      search("");
      filter("");
      pickBrand("");
      notify(
        payload.action === "category"
          ? "Category saved."
          : payload.action === "removeCategory"
            ? "Category removed."
            : (product ? "Product" : "Brand") +
              (payload.action === "delete" ? " removed." : " saved."),
      );
      requestAnimationFrame(() =>
        document
          .getElementById("owner-status")
          ?.scrollIntoView({ block: "nearest" }),
      );
    } catch {
      error("Connection interrupted. Reload to check before trying again.");
    } finally {
      wait(false);
    }
  }
  const rows = (product ? data.items : data.brands)
    .filter((r) => {
      const b =
        "brandId" in r ? data.brands.find((x) => x.id === r.brandId) : r;
      return (
        (!pick || !product || b?.id === pick) &&
        (!status ||
          Boolean(r.visible && b?.visible) === (status === "shown")) &&
        [
          r.name,
          b?.name,
          "model" in r ? r.model : "",
          "category" in r
            ? [r.category, categoryNames.get(r.category)].join(" ")
            : brandCategories(r).join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const change = (next: "product" | "brand") => {
    tab(next);
    filter("");
    pickBrand("");
    search("");
    notify("");
    error("");
  };
  return (
    <>
      <div className="row">
        <h1>Catalogue</h1>
        <button disabled={busy} onClick={() => send({ action: "logout" })}>
          <LogOut />
          Sign out
        </button>
      </div>
      <CategoryManager data={data} send={send} busy={busy} />
      <div className="row tabs">
        <div>
          <button aria-pressed={product} onClick={() => change("product")}>
            <Package />
            Product models · {data.items.length}
          </button>
          <button aria-pressed={!product} onClick={() => change("brand")}>
            <Store />
            Brands · {data.brands.length}
          </button>
        </div>
        <button className="primary" onClick={() => open()} disabled={busy}>
          <Plus />
          Add {kind}
        </button>
      </div>
      <div className="filters">
        <label>
          <Search />
          <input
            type="search"
            aria-label="Search records"
            placeholder={
              product
                ? "Search products, models or brands"
                : "Search brands or categories"
            }
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {product && (
          <select
            aria-label="Filter by brand"
            value={pick}
            onChange={(e) => pickBrand(e.target.value)}
          >
            <option value="">All brands</option>
            {data.brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Visibility"
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All visibility</option>
          <option value="shown">Public</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>
      <div id="owner-status" role="status">
        {note} {rows.length} {rows.length === 1 ? "result" : "results"}
      </div>
      <div role="alert">{err}</div>
      {!rows.length && (
        <section className="empty">
          <h2>
            {query || status || pick
              ? "No matches"
              : product
                ? "No individual models yet"
                : "No brands yet"}
          </h2>
          <p>
            {query || status || pick
              ? "Change your filters to see more."
              : product
                ? "Use Brands to manage categories. Add a product here when you have details for a specific model."
                : "Add a brand before adding its products."}
          </p>
          {(query || status || pick) && (
            <button type="button" onClick={() => change(kind)}>
              Clear filters
            </button>
          )}
        </section>
      )}
      {rows.map((r) => {
        const b =
          "brandId" in r ? data.brands.find((x) => x.id === r.brandId) : r;
        const categories = "categories" in r ? brandCategories(r) : [];
        const models = "categories" in r ? count(r.id) : 0;
        return (
          <article
            className="row"
            data-visible={r.visible && b?.visible}
            key={r.id}
          >
            <div>
              <strong>
                {r.name} {"model" in r ? r.model : ""}
              </strong>
              <div>
                {"brandId" in r ? (
                  b?.name +
                  " · " +
                  groups.find((c) => c.slug === r.category)?.name
                ) : (
                  <>
                    {categories.length === 0
                      ? "No categories selected"
                      : categories.length +
                        (categories.length === 1 ? " category" : " categories")}
                    {models > 0 &&
                      " · " + models + (models === 1 ? " model" : " models")}
                    {categories.length > 0 && (
                      <div className="brandCategories">
                        {categories.join(" · ")}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            <span>
              {!r.visible ? "Hidden" : !b?.visible ? "Brand hidden" : "Public"}
            </span>
            <button aria-label={"Edit " + r.name} onClick={() => open(r)}>
              Edit
            </button>
          </article>
        );
      })}
      <dialog
        ref={dialog}
        aria-labelledby="edit-heading"
        onCancel={(e) => {
          if (busy) e.preventDefault();
          else error("");
        }}
      >
        <form
          method="post"
          action="/api/owner"
          ref={form}
          key={kind + (row?.id || "new")}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (!product && category.trim())
              return error(
                "Click Add category or clear the category name first.",
              );
            if (
              !product &&
              row &&
              (row.visible !== visible || row.name !== name) &&
              !confirm(
                "Save brand changes? " +
                  linked +
                  " linked products will " +
                  (!visible
                    ? "be hidden from customers."
                    : "use this name. Individually visible products will appear publicly."),
              )
            )
              return;
            if (
              product &&
              visible &&
              !confirm(
                "Save " +
                  name +
                  "? " +
                  (target?.visible
                    ? "These details will be public."
                    : "The brand is hidden so this will stay off the site."),
              )
            )
              return;
            send({
              action: kind,
              id: row?.id,
              name,
              visible,
              ...(product
                ? {
                    brandId,
                    category: f.get("category"),
                    description,
                    model,
                    price: price ? Number(price) : undefined,
                    confirmed: f.has("confirmed"),
                    image: image || undefined,
                    rights: f.has("rights"),
                    clear,
                  }
                : {
                    categories: f.getAll("category"),
                    additions: drafts.filter((c) =>
                      f.getAll("newCategory").includes(c.name),
                    ),
                  }),
            });
          }}
        >
          <div className="row">
            <h2 id="edit-heading">
              {row ? "Edit" : "Add"} {kind}
            </h2>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                error("");
                dialog.current?.close();
              }}
            >
              Cancel
            </button>
          </div>
          <fieldset disabled={busy}>
            <label>
              {product ? "Product" : "Brand"} name
              <input
                required
                maxLength={100}
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            {product ? (
              <>
                <label>
                  Brand
                  <select
                    value={brandId}
                    required
                    onChange={(e) => choose(e.target.value)}
                  >
                    <option value="">Choose a brand</option>
                    {data.brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                        {b.visible ? "" : " (hidden)"}
                      </option>
                    ))}
                  </select>
                </label>
                {!data.brands.length && <p>Add a brand first under Brands.</p>}
                <label>
                  Category
                  <select
                    name="category"
                    required
                    defaultValue={row && "category" in row ? row.category : ""}
                  >
                    <option value="">Choose a category</option>
                    {groups.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Model
                  <input
                    value={model}
                    maxLength={80}
                    onChange={(e) => code(e.target.value)}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    maxLength={1200}
                    value={description}
                    onChange={(e) => describe(e.target.value)}
                  />
                </label>
                <label>
                  Confirmed price in ₹ (optional)
                  <input
                    value={price}
                    type="number"
                    min=".01"
                    max="99999999"
                    step=".01"
                    onChange={(e) => amount(e.target.value)}
                  />
                </label>
                {price && (
                  <label>
                    <input type="checkbox" required name="confirmed" /> I
                    checked this price today.
                  </label>
                )}
                <label>
                  Image · JPEG, PNG or WebP up to 3 MB
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      upload("");
                      error("");
                      if (!file) return;
                      if (
                        file.size > 3000000 ||
                        !["image/jpeg", "image/png", "image/webp"].includes(
                          file.type,
                        )
                      ) {
                        e.target.value = "";
                        error("Choose a JPEG, PNG or WebP under 3 MB.");
                        return;
                      }
                      wait(true);
                      try {
                        const bitmap = await createImageBitmap(file);
                        try {
                          if (bitmap.width * bitmap.height > 20000000)
                            throw Error();
                          const scale = Math.min(
                            1,
                            1200 / Math.max(bitmap.width, bitmap.height),
                          );
                          const canvas = document.createElement("canvas");
                          canvas.width = Math.max(
                            1,
                            Math.round(bitmap.width * scale),
                          );
                          canvas.height = Math.max(
                            1,
                            Math.round(bitmap.height * scale),
                          );
                          canvas
                            .getContext("2d")!
                            .drawImage(
                              bitmap,
                              0,
                              0,
                              canvas.width,
                              canvas.height,
                            );
                          const encoded = canvas.toDataURL("image/webp", 0.82);
                          if (
                            !encoded.startsWith("data:image/webp;") ||
                            encoded.length > 1800000
                          )
                            throw Error();
                          upload(encoded);
                          remove(false);
                        } finally {
                          bitmap.close();
                        }
                      } catch {
                        error(
                          "Cannot convert this photo. Try a smaller image in a browser supporting WebP.",
                        );
                      } finally {
                        wait(false);
                      }
                    }}
                  />
                </label>
                {image ? (
                  <label>
                    <input type="checkbox" name="rights" required /> I have
                    permission to use this photo.
                  </label>
                ) : (
                  existing && (
                    <label>
                      <input
                        type="checkbox"
                        checked={clear}
                        onChange={(e) => remove(e.target.checked)}
                      />{" "}
                      Remove current image
                    </label>
                  )
                )}
              </>
            ) : (
              <>
                <p>
                  {linked} linked products. Hiding this brand hides all of them.
                  Showing it restores only individually visible products.
                  Renaming changes their displayed brand.
                </p>
                <details>
                  <summary>Categories</summary>
                  <p>Visible products also link their brand automatically.</p>
                  {groups.map((c) => (
                    <label key={c.slug}>
                      <input
                        type="checkbox"
                        name="category"
                        value={c.slug}
                        defaultChecked={
                          row && "categories" in row
                            ? row.categories.includes(c.slug)
                            : false
                        }
                      />{" "}
                      {c.name} · {c.group}
                    </label>
                  ))}
                  {drafts.map((c) => (
                    <label key={c.name}>
                      <input
                        type="checkbox"
                        name="newCategory"
                        value={c.name}
                        defaultChecked
                      />{" "}
                      {c.name} · {c.group} (new)
                    </label>
                  ))}
                  <fieldset className="newCategory">
                    <legend>Missing a category?</legend>
                    <small>
                      Type a name for a suggested group and illustration. You
                      can change both.
                    </small>
                    <label>
                      New category name
                      <input
                        maxLength={50}
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCategory();
                          }
                        }}
                      />
                    </label>
                    <label>
                      Group
                      <select
                        value={group}
                        onChange={(e) => setSection(e.target.value)}
                      >
                        {sections.map((g) => (
                          <option key={g}>{g}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Illustration
                      <select
                        aria-label="Illustration"
                        value={icon}
                        onChange={(e) => setIcon(e.target.value)}
                      >
                        <option value="">Choose an illustration</option>
                        {choices.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    {icon && (
                      <div className="iconSample">
                        <Appliance slug={icon} />
                        <span>
                          {category.trim() || "Preview"} · {group}
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={busy || drafts.length >= 20}
                      onClick={addCategory}
                    >
                      Add category
                    </button>
                    <small role="status">
                      {drafts.length
                        ? drafts.at(-1)?.name + " added above. "
                        : ""}
                      Save the brand to keep checked categories. They appear
                      publicly with a visible brand or product.
                    </small>
                  </fieldset>
                </details>
              </>
            )}
            <label>
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => show(e.target.checked)}
              />{" "}
              Show {kind} on the public site
            </label>
            <aside>
              <small>
                Preview ·{" "}
                {visible && (!product || target?.visible) ? "Public" : "Hidden"}
              </small>
              {preview && (
                <Image
                  unoptimized
                  src={preview}
                  alt="Product preview"
                  width={120}
                  height={105}
                />
              )}
              <strong>
                {product && target?.name} {name} {model}
              </strong>
              {product && (
                <div>
                  {description}
                  <br />
                  {price
                    ? "₹" + Number(price).toLocaleString("en-IN")
                    : "Ask for price"}{" "}
                  · Confirm stock with the shop
                </div>
              )}
            </aside>
            {row && linked > 0 && (
              <p>
                Move or remove all linked products before deleting this brand.
              </p>
            )}
            <div role="alert">{err}</div>
            <div className="row">
              <button className="primary">
                {busy ? "Saving…" : "Save " + kind}
              </button>
              {row && (
                <button
                  className="danger"
                  type="button"
                  disabled={linked > 0}
                  onClick={() => {
                    if (
                      confirm(
                        "Permanently remove " +
                          row.name +
                          "? This cannot be undone here.",
                      )
                    )
                      send({ action: "delete", kind, id: row.id });
                  }}
                >
                  Remove {kind}
                </button>
              )}
            </div>
          </fieldset>
        </form>
      </dialog>
    </>
  );
}
