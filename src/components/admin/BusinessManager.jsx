import { Mail, MapPin, MessageCircle, Phone, Plus, Trash2 } from "lucide-react";
import { socialPlatforms } from "../../data/business.js";
import { moveItem, newId, useContentCollection, useUnsavedChangesWarning } from "../../lib/adminApi.js";
import { Card, LoadState, PageHeader, ReorderButtons, SaveBar, Select, TextArea, TextInput, useSaveHandler } from "./AdminUI.jsx";

const platformOptions = Object.entries(socialPlatforms).map(([value, label]) => ({ value, label }));

function digits(value = "") {
  return value.replace(/[^\d]/g, "");
}

function ContactPreview({ data }) {
  const whatsapp = data.whatsapp || data.phone;
  return (
    <div className="admin-subcard grid gap-2 text-sm">
      <p className="font-bold text-ink">Footer preview</p>
      <p className="text-muted">{data.footerTagline}</p>
      <p className="flex items-center gap-2 text-muted"><Phone size={14} aria-hidden="true" /> Phone: {data.phone}</p>
      <p className="flex items-start gap-2 text-muted"><MessageCircle className="mt-1 shrink-0" size={14} aria-hidden="true" /> <span>WhatsApp: {whatsapp}<span className="block text-xs">Opens wa.me/{digits(whatsapp)}</span></span></p>
      {data.email && <p className="flex items-center gap-2 text-muted"><Mail size={14} aria-hidden="true" /> {data.email}</p>}
      {data.address && <p className="flex items-center gap-2 text-muted"><MapPin size={14} aria-hidden="true" /> {data.address}</p>}
      {data.hours && <p className="text-muted">Hours: {data.hours}</p>}
    </div>
  );
}

export default function BusinessManager() {
  const collection = useContentCollection("business");
  const handleSave = useSaveHandler(collection, "Business info");
  useUnsavedChangesWarning(collection.dirty);
  const data = collection.data;
  const update = (patch) => collection.setData((current) => ({ ...current, ...patch }));
  const links = data?.socialLinks || [];
  const setLinks = (socialLinks) => update({ socialLinks });

  return (
    <LoadState collection={collection}>
      {data && (
        <>
          <PageHeader
            eyebrow="Website content"
            title="Business info"
            description="Contact details and social profiles used in the footer, contact links, WhatsApp buttons and Google structured data across the whole website."
          />
          <div className="grid gap-6 pb-24 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid min-w-0 gap-6 self-start">
              <Card description="Keep the phone number identical to your Google Business Profile." title="Contact details">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput hint="With country code, e.g. +92 346 2641229" label="Phone number" onChange={(phone) => update({ phone })} required type="tel" value={data.phone} />
                  <TextInput hint="Leave empty if it is the same as the phone number." label="WhatsApp number" onChange={(whatsapp) => update({ whatsapp })} type="tel" value={data.whatsapp} />
                  <TextInput hint="Optional. Shown in the footer." label="Email" onChange={(email) => update({ email })} placeholder="hello@qordictech.com" type="email" value={data.email} />
                  <TextInput hint="Optional, e.g. Mon-Sat, 10am-7pm PKT" label="Business hours" max={200} onChange={(hours) => update({ hours })} value={data.hours} />
                  <TextInput className="sm:col-span-2" hint="Optional. Leave empty to show “Based in Pakistan, serving clients worldwide”." label="Address" max={300} onChange={(address) => update({ address })} value={data.address} />
                </div>
              </Card>

              <Card description="The short company description under the logo in the footer." title="Footer text">
                <TextArea label="Footer tagline" max={300} onChange={(footerTagline) => update({ footerTagline })} rows={3} value={data.footerTagline} />
              </Card>

              <Card
                actions={
                  <button
                    className="admin-button"
                    disabled={links.length >= 12}
                    onClick={() => setLinks([...links, { id: newId(), platform: "facebook", label: "", handle: "", url: "" }])}
                    type="button"
                  >
                    <Plus size={15} aria-hidden="true" /> Add profile
                  </button>
                }
                description="Shown as icons in the footer. Real profile pages also tell Google which accounts belong to Qordic."
                title="Social media"
              >
                {links.length === 0 ? (
                  <p className="text-sm text-muted">No social profiles added.</p>
                ) : (
                  <ul className="grid gap-4">
                    {links.map((link, index) => (
                      <li className="admin-subcard" key={link.id}>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-ink">{link.label || socialPlatforms[link.platform]}</p>
                          <span className="flex items-center gap-1">
                            <ReorderButtons index={index} length={links.length} onMove={(position, delta) => setLinks(moveItem(links, position, delta))} />
                            <button aria-label="Remove profile" className="admin-icon-button text-danger" onClick={() => setLinks(links.filter((item) => item.id !== link.id))} type="button">
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </span>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Select label="Platform" onChange={(platform) => setLinks(links.map((item) => (item.id === link.id ? { ...item, platform } : item)))} options={platformOptions} value={link.platform} />
                          <TextInput label="Handle (optional)" onChange={(handle) => setLinks(links.map((item) => (item.id === link.id ? { ...item, handle } : item)))} placeholder="@qordictech" value={link.handle} />
                          <TextInput className="sm:col-span-2" label="Profile link" onChange={(url) => setLinks(links.map((item) => (item.id === link.id ? { ...item, url: url.trim() } : item)))} placeholder="https://www.facebook.com/…" required type="url" value={link.url} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
            <div className="self-start xl:sticky xl:top-24">
              <ContactPreview data={data} />
            </div>
          </div>
          <SaveBar collection={collection} onSave={() => handleSave()} />
        </>
      )}
    </LoadState>
  );
}
