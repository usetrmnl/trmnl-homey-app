'use strict';

// POSTs a Snapshot to the push URL: TRMNL's homey plugin, a private plugin or a self-hosted server.
// The native homey plugin reads only these device fields once a device has capabilities, and only at the top level.
const isTrmnlPluginDataUrl = (url) => /\/api\/plugin_settings\/[^/]+\/data\/?$/.test(new URL(url).pathname);
const compactDevice = ({ name, zone, klass, available, capabilities }) => ({ name, zone, klass, available, capabilities });

// A private plugin (`/custom_plugins/:uuid`) reads `merge_variables`, and a self-hosted server may read any field.
const pushBody = (url, snapshot) =>
  isTrmnlPluginDataUrl(url)
    ? { ...snapshot, devices: snapshot.devices.map(compactDevice) }
    : { ...snapshot, merge_variables: snapshot };

async function pushSnapshot(url, snapshot) {
  const body = pushBody(url, snapshot);
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`TRMNL push failed: HTTP ${response.status}`);
  }
}

module.exports = { pushSnapshot };
