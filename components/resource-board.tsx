
async function save() {
  setSaving(true);
  setError('');

  try {
    const body: Record<string, unknown> = {
      ...values,
      ...(editing ? { id: editing.id } : {}),
    };

    if (kind === 'notes' || kind === 'library') {
      body.tags = values.tags || '';
    }

    const r = await fetch(`/api/${kind}`, {
      method: editing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const d = await r.json();

    if (!r.ok) {
      throw new Error(d.message || 'Não foi possível salvar.');
    }

    setItems(old =>
      editing
        ? old.map(i => i.id === editing.id ? d.item : i)
        : [d.item, ...old]
    );

    setOpen(false);
  } catch (e: unknown) {
    setError(e instanceof Error ? e.message : 'Erro ao salvar no Notion.');
  } finally {
    setSaving(false);
  }
}
