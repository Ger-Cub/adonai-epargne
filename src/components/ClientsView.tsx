import React, { useState, useEffect } from 'react';
import type { Client, UserProfile } from '../lib/types';
import { UserPlus, Search, Phone, MapPin, Plus, X, ChevronUp } from 'lucide-react';

interface ClientsViewProps {
    clients: Client[];
    currentUser: UserProfile;
    onCreateClient: (client: Omit<Client, 'id' | 'created_at' | 'updated_at'>) => void;
    onSelectClientForCarnet?: (client: Client) => void;
}

export const ClientsView: React.FC<ClientsViewProps> = ({
    clients,
    currentUser,
    onCreateClient,
    onSelectClientForCarnet
}) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [msg, setMsg] = useState('');
    const [mobileFormOpen, setMobileFormOpen] = useState(false);

    // Lock body scroll when mobile form sheet is open
    useEffect(() => {
        if (mobileFormOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [mobileFormOpen]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !phone || !address) {
            alert('Veuillez remplir tous les champs.');
            return;
        }

        onCreateClient({
            name,
            phone,
            address,
            created_by: currentUser.id,
            updated_by: currentUser.id
        });

        setName('');
        setPhone('');
        setAddress('');
        setMsg('Client enregistré avec succès.');
        setMobileFormOpen(false);
        setTimeout(() => setMsg(''), 4000);
    };

    // Searching filter
    const filteredClients = clients.filter(c => {
        const matchesSearch =
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.phone.includes(searchQuery);
        return matchesSearch;
    });

    /* ── Shared form UI ── */
    const formContent = (
        <form onSubmit={handleCreate}>
            <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label">Nom Complet</label>
                <input
                    type="text"
                    className="form-control"
                    placeholder="Nom du client"
                    value={name}
                    onChange={e => setName(e.target.value)}
                />
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label">Numéro de Téléphone</label>
                <input
                    type="text"
                    className="form-control"
                    placeholder="Ex: +243 ..."
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label">Adresse Domicile/Travail</label>
                <input
                    type="text"
                    className="form-control"
                    placeholder="Quartier, Avenue, Références..."
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Enregistrer Client
            </button>
        </form>
    );

    return (
        <div>
            <div className="section-header">
                <div>
                    <h2 className="section-title">Gestion des Clients</h2>
                    <p className="section-desc">Enregistrez et consultez les fiches des clients de l'organisation.</p>
                </div>
            </div>

            {msg && (
                <div style={{
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    backgroundColor: 'var(--success-bg)',
                    color: '#047857',
                    border: '1px solid var(--success-border)',
                    fontWeight: 600,
                    fontSize: '13px'
                }}>
                    {msg}
                </div>
            )}

            {/* ── DESKTOP layout: side by side ── */}
            <div className="clients-desktop-grid">

                {/* Clients List panel */}
                <div className="panel clients-list-panel">
                    <div className="panel-header" style={{ flexDirection: 'column', gap: '12px', alignItems: 'stretch' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 className="panel-title">Fiches clients</h3>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-light)' }}>
                                {filteredClients.length} clients trouvés
                            </span>
                        </div>

                        <div style={{ position: 'relative' }}>
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', width: '16px', height: '16px' }} />
                            <input
                                type="text"
                                className="form-control"
                                style={{ paddingLeft: '38px', width: '100%' }}
                                placeholder="Rechercher par nom ou numéro..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="panel-body" style={{ padding: 0 }}>
                        {filteredClients.length === 0 ? (
                            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-light)' }}>
                                Aucun client enregistré ou correspondant à la recherche.
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="responsive-table">
                                    <thead>
                                        <tr>
                                            <th>Nom Client</th>
                                            <th>Coordonnées</th>
                                            <th>Créé Le</th>
                                            <th style={{ textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredClients.map(c => (
                                            <tr key={c.id}>
                                                <td>
                                                    <div style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{c.name}</div>
                                                    <span style={{ fontSize: '11px', color: 'var(--text-light)' }}>ID: {c.id}</span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                                                        <Phone size={12} style={{ color: 'var(--text-light)' }} />
                                                        <span>{c.phone}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', marginTop: '2px' }}>
                                                        <MapPin size={12} style={{ color: 'var(--text-light)' }} />
                                                        <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                                                            {c.address}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>{new Date(c.created_at).toLocaleDateString()}</td>
                                                <td style={{ textAlign: 'right' }}>
                                                    {currentUser.role === 'agent' && onSelectClientForCarnet && (
                                                        <button
                                                            className="btn btn-primary"
                                                            style={{ padding: '6px 12px', fontSize: '12px' }}
                                                            onClick={() => onSelectClientForCarnet(c)}
                                                        >
                                                            <Plus size={14} /> Nv Carnet
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── DESKTOP Creation panel ── */}
                {currentUser.role === 'agent' && (
                    <div className="panel clients-form-panel">
                        <div className="panel-header">
                            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <UserPlus size={18} />
                                Nouveau Client
                            </h3>
                        </div>
                        <div className="panel-body">
                            {formContent}
                        </div>
                    </div>
                )}
            </div>

            {/* ── MOBILE FAB: open bottom sheet form ── */}
            {currentUser.role === 'agent' && (
                <button
                    className="mobile-fab-add no-print"
                    onClick={() => setMobileFormOpen(true)}
                    aria-label="Ajouter un client"
                >
                    <UserPlus size={22} />
                    <span>Nouveau client</span>
                </button>
            )}

            {/* ── MOBILE Bottom Sheet Form ── */}
            {currentUser.role === 'agent' && (
                <>
                    {/* Sheet backdrop */}
                    <div
                        className={`mobile-sheet-backdrop ${mobileFormOpen ? 'open' : ''}`}
                        onClick={() => setMobileFormOpen(false)}
                    />
                    {/* Sheet panel */}
                    <div className={`mobile-bottom-sheet ${mobileFormOpen ? 'open' : ''} no-print`}>
                        {/* Handle + header */}
                        <div className="mobile-sheet-handle-row">
                            <div className="mobile-sheet-handle" />
                        </div>
                        <div className="mobile-sheet-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <UserPlus size={20} style={{ color: 'var(--primary)' }} />
                                <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-dark)' }}>Nouveau Client</h3>
                            </div>
                            <button
                                className="mobile-sheet-close"
                                onClick={() => setMobileFormOpen(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="mobile-sheet-body">
                            {formContent}
                        </div>
                        {/* Scroll hint */}
                        <div className="mobile-sheet-scroll-hint">
                            <ChevronUp size={14} style={{ opacity: 0.4 }} />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
