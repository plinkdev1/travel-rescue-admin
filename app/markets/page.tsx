"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, Toggle, TextField, Spinner, Icon } from "@/components/ui";

export default function Markets() {
  const { actorUserId } = useActor();
  const countries = useQuery(api.admin.listCountries, actorUserId ? { actorUserId } : "skip");
  const regions = useQuery(api.admin.listRegionsAdmin, actorUserId ? { actorUserId } : "skip");
  const setCountry = useMutation(api.admin.setCountry);
  const setRegionActive = useMutation(api.admin.setRegionActive);
  const createRegion = useMutation(api.admin.createRegion);

  const [nc, setNc] = useState({ code: "", name: "", currency: "EUR" });
  const [nr, setNr] = useState({ name: "", country: "PT", currency: "EUR", lat: "", lng: "" });

  const addCountry = () => {
    if (!actorUserId || !nc.code) return;
    setCountry({ actorUserId, code: nc.code.toUpperCase(), name: nc.name || nc.code, currency: nc.currency, enabled: true });
    setNc({ code: "", name: "", currency: "EUR" });
  };
  const addRegion = () => {
    if (!actorUserId || !nr.name || !nr.lat) return;
    const lat = parseFloat(nr.lat);
    const lng = parseFloat(nr.lng);
    const d = 0.05;
    createRegion({
      actorUserId,
      name: nr.name,
      country: nr.country.toUpperCase(),
      currency: nr.currency,
      centerGeo: { lat, lng },
      bounds: { ne: { lat: lat + d, lng: lng + d }, sw: { lat: lat - d, lng: lng - d } },
      geofence: [
        { lat: lat + d, lng: lng - d },
        { lat: lat + d, lng: lng + d },
        { lat: lat - d, lng: lng + d },
        { lat: lat - d, lng: lng - d },
      ],
      locales: ["en"],
    });
    setNr({ name: "", country: "PT", currency: "EUR", lat: "", lng: "" });
  };

  const scaffoldMarket = useMutation(api.markets.scaffoldMarket);
  const [sm, setSm] = useState({ region: "", country: "FR", currency: "EUR", lat: "", lng: "", points: "3" });
  const doScaffold = () => {
    if (!actorUserId || !sm.region || !sm.lat) return;
    const lat = parseFloat(sm.lat);
    const lng = parseFloat(sm.lng);
    const d = 0.06;
    scaffoldMarket({
      actorUserId,
      country: sm.country.toUpperCase(),
      countryName: sm.country.toUpperCase(),
      regionName: sm.region,
      currency: sm.currency,
      center: { lat, lng },
      bounds: { ne: { lat: lat + d, lng: lng + d }, sw: { lat: lat - d, lng: lng - d } },
      locales: ["en"],
      dispensePoints: Math.max(1, Math.min(parseInt(sm.points, 10) || 3, 10)),
    });
    setSm({ region: "", country: "FR", currency: "EUR", lat: "", lng: "", points: "3" });
  };

  return (
    <>
      <PageHeader title="Markets" subtitle="Enable countries and add geofenced regions on demand" />
      <div className="grid grid-cols-1 gap-6 p-8 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-extrabold text-ink">Countries</h2>
          {!countries ? (
            <Spinner />
          ) : (
            <div className="space-y-2">
              {countries.map((c: any) => (
                <div key={c._id} className="flex items-center justify-between rounded-tile bg-canvas px-4 py-3">
                  <div>
                    <p className="font-bold text-ink">{c.name} <span className="text-subtle">· {c.code}</span></p>
                    <p className="text-xs text-subtle">{c.currency} · {c.defaultLocale}</p>
                  </div>
                  <Toggle checked={c.enabled} onChange={(v) => actorUserId && setCountry({ actorUserId, code: c.code, enabled: v })} />
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 space-y-2 border-t border-line pt-4">
            <p className="text-sm font-bold text-ink">Add a country</p>
            <div className="grid grid-cols-3 gap-2">
              <TextField value={nc.code} onChange={(v) => setNc({ ...nc, code: v })} placeholder="ES" />
              <TextField value={nc.name} onChange={(v) => setNc({ ...nc, name: v })} placeholder="Spain" />
              <TextField value={nc.currency} onChange={(v) => setNc({ ...nc, currency: v })} placeholder="EUR" />
            </div>
            <Button size="sm" onClick={addCountry} disabled={!actorUserId}><Icon name="plus" size={16} /> Add country</Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-extrabold text-ink">Regions</h2>
          {!regions ? (
            <Spinner />
          ) : (
            <div className="space-y-2">
              {regions.map((r: any) => (
                <div key={r._id} className="flex items-center justify-between rounded-tile bg-canvas px-4 py-3">
                  <div>
                    <p className="font-bold text-ink">{r.name} <span className="text-subtle">· {r.country}</span></p>
                    <p className="text-xs text-subtle">{r.spotCount} spots · {r.currency}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.hasGeofence ? <Badge tone="brand">Geofenced</Badge> : null}
                    <Toggle checked={r.active} onChange={(v) => actorUserId && setRegionActive({ actorUserId, regionId: r._id, active: v })} />
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 space-y-2 border-t border-line pt-4">
            <p className="text-sm font-bold text-ink">Add a region (with geofence)</p>
            <div className="grid grid-cols-2 gap-2">
              <TextField value={nr.name} onChange={(v) => setNr({ ...nr, name: v })} placeholder="Porto" />
              <TextField value={nr.country} onChange={(v) => setNr({ ...nr, country: v })} placeholder="PT" />
              <TextField value={nr.lat} onChange={(v) => setNr({ ...nr, lat: v })} placeholder="lat 41.15" />
              <TextField value={nr.lng} onChange={(v) => setNr({ ...nr, lng: v })} placeholder="lng -8.61" />
            </div>
            <Button size="sm" onClick={addRegion} disabled={!actorUserId}><Icon name="plus" size={16} /> Add region</Button>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-1 text-lg font-extrabold text-ink">Scaffold a full market</h2>
          <p className="mb-4 text-sm text-subtle">
            One call: enable the country, create the region, and seed a trusted hub + sealed-only dispense/return points. Add stock afterwards under Nodes.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
            <TextField value={sm.region} onChange={(v) => setSm({ ...sm, region: v })} placeholder="Paris" />
            <TextField value={sm.country} onChange={(v) => setSm({ ...sm, country: v })} placeholder="FR" />
            <TextField value={sm.currency} onChange={(v) => setSm({ ...sm, currency: v })} placeholder="EUR" />
            <TextField value={sm.lat} onChange={(v) => setSm({ ...sm, lat: v })} placeholder="lat 48.85" />
            <TextField value={sm.lng} onChange={(v) => setSm({ ...sm, lng: v })} placeholder="lng 2.35" />
            <TextField value={sm.points} onChange={(v) => setSm({ ...sm, points: v })} placeholder="points 3" />
          </div>
          <div className="mt-2">
            <Button size="sm" onClick={doScaffold} disabled={!actorUserId}><Icon name="plus" size={16} /> Scaffold market</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
