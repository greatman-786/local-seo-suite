import { createBusinessAction } from "./actions";

export default function OnboardingPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">Add a business location</h1>
      <p className="mt-1 text-sm text-slate-600">
        We'll use this profile for GBP audits, keyword research, citation scans, and review aggregation.
      </p>

      <form action={createBusinessAction} className="card card-pad mt-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="label">Business name *</label>
            <input name="name" required className="input" placeholder="e.g. Brooklyn Heights Pizza Co." />
          </div>
          <div>
            <label className="label">Primary category *</label>
            <input name="category" required className="input" placeholder="e.g. Italian Restaurant" />
          </div>
          <div>
            <label className="label">Website</label>
            <input name="website" className="input" placeholder="https://..." />
          </div>
          <div>
            <label className="label">Phone</label>
            <input name="phone" className="input" placeholder="(555) 555-1234" />
          </div>
          <div>
            <label className="label">Address</label>
            <input name="addressLine" className="input" placeholder="123 Main St" />
          </div>
          <div>
            <label className="label">City *</label>
            <input name="city" required className="input" placeholder="Brooklyn" />
          </div>
          <div>
            <label className="label">State / Region</label>
            <input name="region" className="input" placeholder="NY" />
          </div>
          <div>
            <label className="label">Postal code</label>
            <input name="postalCode" className="input" placeholder="11201" />
          </div>
          <div>
            <label className="label">Service radius (miles)</label>
            <input type="number" name="serviceRadius" className="input" placeholder="5" />
          </div>
          <div>
            <label className="label">Years in business</label>
            <input type="number" name="yearsInBusiness" className="input" placeholder="3" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Services (comma-separated)</label>
            <input name="services" className="input" placeholder="dine-in, delivery, catering" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Unique selling points</label>
            <textarea name="uniqueSellingPoints" className="input" rows={2} placeholder="wood-fired pizza, family recipes, late-night hours" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Short description</label>
            <textarea name="description" className="input" rows={3} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="submit" className="btn-primary">Create business</button>
        </div>
      </form>
    </div>
  );
}
