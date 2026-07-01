import React, { useState } from 'react';
import type { SavingsCarnet, Client, UserProfile, CarnetDeposit } from '../lib/types';
import { Plus, CheckCircle, Lock, FileText, ArrowRight, Edit2 } from 'lucide-react';

interface CarnetsViewProps {
    carnets: SavingsCarnet[];
    clients: Client[];
    deposits: CarnetDeposit[];
    currentUser: UserProfile;
    onCreateCarnet: (carnet: Omit<SavingsCarnet, 'id' | 'carnet_number' | 'supervisor_id' | 'status' | 'created_at' | 'updated_at'>, firstDeposit: number) => void;
    onAddDeposit: (deposit: Omit<CarnetDeposit, 'id' | 'slots_count' | 'created_at' | 'updated_at'>) => void;
    onUpdateDailyMise: (carnetId: string, newMise: number) => void;
    onRequestWithdrawal: (carnetId: string, amount: number) => void;
    selectedClientFromQuickLink: Client | null;
    clearQuickLinkClient: () => void;
}

export const CarnetsView: React.FC<CarnetsViewProps> = ({
    carnets,
    clients,
    deposits: _deposits,
    currentUser,
    onCreateCarnet,
    onAddDeposit,
    onUpdateDailyMise,
    onRequestWithdrawal,
    selectedClientFromQuickLink,
    clearQuickLinkClient
}) => {
    const [selectedClientId, setSelectedClientId] = useState('');
    const [dailyMise, setDailyMise] = useState(1000);
    const [firstDeposit, setFirstDeposit] = useState(1000);

    // Selection state for viewing specific carnet details
    const [activeCarnetId, setActiveCarnetId] = useState<string | null>(null);
    const detailRef = React.useRef<HTMLDivElement | null>(null);

    // Form states for deposit and editing
    const [depositAmount, setDepositAmount] = useState(1000);
    const [isEditingMise, setIsEditingMise] = useState(false);
    const [editMiseAmount, setEditMiseAmount] = useState(1000);
    const [msg, setMsg] = useState({ text: '', type: '' });

    // Handle selected client from Quick Link
    React.useEffect(() => {
        if (selectedClientFromQuickLink) {
            setSelectedClientId(selectedClientFromQuickLink.id);
            // Auto set values
            setDailyMise(1000);
            setFirstDeposit(1000);
        }
    }, [selectedClientFromQuickLink]);

    const activeCarnetDetails = carnets.find(c => c.id === activeCarnetId);

    // Sync edits default values when active carnet changes
    React.useEffect(() => {
        if (activeCarnetDetails) {
            setDepositAmount(activeCarnetDetails.daily_mise);
            setEditMiseAmount(activeCarnetDetails.daily_mise);
            setIsEditingMise(false);
        }
    }, [activeCarnetId]);

    React.useEffect(() => {
        if (!activeCarnetId || !detailRef.current) return;
        if (window.innerWidth > 900) return;

        detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [activeCarnetId]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClientId) {
            setMsg({ text: 'Veuillez sélectionner un client.', type: 'error' });
            return;
        }

        try {
            onCreateCarnet({
                client_id: selectedClientId,
                daily_mise: dailyMise,
                agent_id: currentUser.id,
                created_by: currentUser.id,
                updated_by: currentUser.id
            }, firstDeposit);

            setSelectedClientId('');
            setDailyMise(1000);
            setFirstDeposit(1000);
            clearQuickLinkClient();

            setMsg({ text: 'Carnet d\'épargne initié avec le premier versement (Facture fixe de 500 FC enregistrée).', type: 'success' });
            setTimeout(() => setMsg({ text: '', type: '' }), 4000);
        } catch (err: any) {
            setMsg({ text: err.message || 'Erreur lors de la création.', type: 'error' });
        }
    };

    const handleDepositSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeCarnetDetails) return;

        try {
            onAddDeposit({
                carnet_id: activeCarnetDetails.id,
                amount: depositAmount,
                created_by: currentUser.id,
                updated_by: currentUser.id
            });

            setMsg({ text: `Dépôt de ${depositAmount} FC validé avec succès.`, type: 'success' });
            setTimeout(() => setMsg({ text: '', type: '' }), 4000);

            // Force recalculation locally
            setDepositAmount(activeCarnetDetails.daily_mise);
        } catch (err: any) {
            setMsg({ text: err.message || 'Erreur dépôt.', type: 'error' });
        }
    };

    const handleMiseEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeCarnetDetails) return;

        try {
            onUpdateDailyMise(activeCarnetDetails.id, editMiseAmount);
            setIsEditingMise(false);
            setMsg({ text: `Mise journalière modifiée à ${editMiseAmount} FC.`, type: 'success' });
            setTimeout(() => setMsg({ text: '', type: '' }), 4000);
        } catch (err: any) {
            setMsg({ text: err.message || 'Erreur mise.', type: 'error' });
        }
    };

    const handleRequestWithdrawal = () => {
        if (!activeCarnetDetails) return;
        try {
            const netAmount = (activeCarnetDetails.total_deposited || 0) - activeCarnetDetails.daily_mise;
            onRequestWithdrawal(activeCarnetDetails.id, netAmount);
            setMsg({ text: `Demande de retrait de ${netAmount} FC envoyée à la comptabilité.`, type: 'success' });
            setTimeout(() => setMsg({ text: '', type: '' }), 4000);
        } catch (err: any) {
            setMsg({ text: err.message || 'Erreur retrait.', type: 'error' });
        }
    };

    // Helper check: Is the carnet less than 24h old?
    const canEditParam = (createdTime: string) => {
        const elapsed = Date.now() - new Date(createdTime).getTime();
        return elapsed < 24 * 60 * 60 * 1000;
    };

    return (
        <div>
            <div className="section-header">
                <div>
                    <h2 className="section-title">Gestion des Carnets d'Épargne</h2>
                    <p className="section-desc">Créez et suivez les versements des carnets des clients.</p>
                </div>
            </div>

            {msg.text && (
                <div style={{
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    backgroundColor: msg.type === 'success' ? 'var(--success-bg)' : 'var(--error-bg)',
                    color: msg.type === 'success' ? '#047857' : '#b91c1c',
                    border: `1px solid ${msg.type === 'success' ? 'var(--success-border)' : 'var(--error-border)'}`,
                    fontWeight: 600,
                    fontSize: '13px'
                }}>
                    {msg.text}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>

                {/* LEFT COLUMN: List of Carnets & Create Form */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                    {/* Agent Creation Form */}
                    {currentUser.role === 'agent' && (
                        <div className="panel">
                            <div className="panel-header">
                                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Plus size={18} />
                                    Ouvrir un nouveau carnet
                                </h3>
                            </div>
                            <div className="panel-body">
                                <form onSubmit={handleCreate}>
                                    <div className="form-group" style={{ marginBottom: '12px' }}>
                                        <label className="form-label">Sélectionner le Client</label>
                                        <select
                                            className="form-control"
                                            value={selectedClientId}
                                            onChange={e => setSelectedClientId(e.target.value)}
                                        >
                                            <option value="">-- Choisir un client --</option>
                                            {clients.map(c => (
                                                <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-row" style={{ marginBottom: '12px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Mise journalière (FC)</label>
                                            <select
                                                className="form-control"
                                                value={dailyMise}
                                                onChange={e => {
                                                    const v = parseInt(e.target.value);
                                                    setDailyMise(v);
                                                    setFirstDeposit(v); // set default first deposit equal to mise
                                                }}
                                            >
                                                <option value={500}>500 FC</option>
                                                <option value={1000}>1 000 FC</option>
                                                <option value={2000}>2 000 FC</option>
                                                <option value={3000}>3 000 FC</option>
                                                <option value={5000}>5 000 FC</option>
                                                <option value={10000}>10 000 FC</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Premier versement (FC)</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={firstDeposit}
                                                min={dailyMise}
                                                step={dailyMise}
                                                onChange={e => setFirstDeposit(parseInt(e.target.value))}
                                            />
                                            <span style={{ fontSize: '10px', color: 'var(--text-light)', marginTop: '2px' }}>
                                                Multiple exact de {dailyMise} FC
                                            </span>
                                        </div>
                                    </div>

                                    <div style={{
                                        backgroundColor: 'var(--bg-app)',
                                        padding: '12px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--border)',
                                        fontSize: '11px',
                                        color: 'var(--text-medium)',
                                        marginBottom: '16px'
                                    }}>
                                        ⚖️ <strong>Frais fixes de 500 FC</strong> facturés et prélevés à la validation du carnet. Le premier dépôt (minimum {dailyMise} FC) est retenu à l'archivage.
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                        Créer & Déposer le 1er versement
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Carnets List Tracker */}
                    <div className="panel">
                        <div className="panel-header">
                            <h3 className="panel-title">Suivi des Carnets en service</h3>
                        </div>
                        <div className="panel-body" style={{ padding: 0 }}>
                            {carnets.length === 0 ? (
                                <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-light)' }}>
                                    Aucun carnet opérationnel à afficher.
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    {carnets.map(c => {
                                        const progress = ((c.total_slots || 0) / 31) * 100;
                                        return (
                                            <div
                                                key={c.id}
                                                style={{
                                                    padding: '16px 24px',
                                                    borderBottom: '1px solid var(--border)',
                                                    cursor: 'pointer',
                                                    backgroundColor: activeCarnetId === c.id ? 'var(--primary-light)' : 'transparent',
                                                    transition: 'background 0.2s',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '8px'
                                                }}
                                                onClick={() => setActiveCarnetId(c.id)}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <div>
                                                        <span style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{c.carnet_number}</span>
                                                        <span style={{ fontSize: '12px', color: 'var(--text-light)', marginLeft: '8px' }}>
                                                            ({c.client_name})
                                                        </span>
                                                    </div>
                                                    <span className={`badge ${c.status === 'pending' ? 'badge-pending' :
                                                        c.status === 'active' ? 'badge-active' :
                                                            c.status === 'locked' ? 'badge-locked' : 'badge-archived'
                                                        }`}>
                                                        {c.status === 'pending' && 'En attente'}
                                                        {c.status === 'active' && 'Validé (En cours)'}
                                                        {c.status === 'locked' && 'Verrouillé 🔒'}
                                                        {c.status === 'archived' && 'Archivé ✅'}
                                                    </span>
                                                </div>

                                                <div style={{ fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
                                                    <span>Mise: <strong>{c.daily_mise.toLocaleString()} FC / Jour</strong></span>
                                                    <span>Slots: <strong>{c.total_slots} / 31</strong></span>
                                                </div>

                                                {/* Visual tiny progress bar */}
                                                <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                                                    <div
                                                        style={{
                                                            width: `${progress}%`,
                                                            height: '100%',
                                                            backgroundColor: c.status === 'locked' ? 'var(--locked-color)' : c.status === 'archived' ? 'var(--archived-color)' : 'var(--success-color)'
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* RIGHT COLUMN: Selected Carnet Grid Details */}
                <div ref={detailRef} style={{ gridColumn: 'span 1' }}>
                    {activeCarnetDetails ? (
                        <div className="panel">
                            <div className="panel-header" style={{ flexWrap: 'wrap', gap: '8px' }}>
                                <div>
                                    <h3 className="panel-title">{activeCarnetDetails.carnet_number}</h3>
                                    <span style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                                        Client : <strong>{activeCarnetDetails.client_name}</strong> ({activeCarnetDetails.client_phone})
                                    </span>
                                </div>

                                {/* 24 hour edit indicator */}
                                {currentUser.role === 'agent' && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        {canEditParam(activeCarnetDetails.created_at) ? (
                                            <span className="badge badge-active" style={{ fontSize: '9px' }}>Modifiable (24h)</span>
                                        ) : (
                                            <span className="badge badge-archived" style={{ fontSize: '9px' }}>Lecture seule</span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="panel-body">
                                {/* Statistics panel detail */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '24px', backgroundColor: 'var(--bg-app)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                    <div>
                                        <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Mise Quotidienne</span>
                                        <strong style={{ fontSize: '18px', color: 'var(--text-dark)' }}>{activeCarnetDetails.daily_mise.toLocaleString()} FC</strong>
                                    </div>
                                    <div>
                                        <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Total Épargné (Cumulé)</span>
                                        <strong style={{ fontSize: '18px', color: 'var(--primary)' }}>{(activeCarnetDetails.total_deposited || 0).toLocaleString()} FC</strong>
                                    </div>
                                    <div style={{ marginTop: '8px' }}>
                                        <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Frais Rétention (1er Dépôt)</span>
                                        <strong style={{ fontSize: '14px', color: 'var(--error-color)' }}>{activeCarnetDetails.daily_mise.toLocaleString()} FC</strong>
                                    </div>
                                    <div style={{ marginTop: '8px' }}>
                                        <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Montant Retirable Net</span>
                                        <strong style={{ fontSize: '14px', color: 'var(--success-color)' }}>
                                            {Math.max(0, (activeCarnetDetails.total_deposited || 0) - activeCarnetDetails.daily_mise).toLocaleString()} FC
                                        </strong>
                                    </div>
                                </div>

                                {/* Slots Grid section */}
                                <div className="slots-container">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span className="form-label">Slots Remplis ({activeCarnetDetails.total_slots} / 31)</span>
                                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>
                                            {Math.round(((activeCarnetDetails.total_slots || 0) / 31) * 100)} %
                                        </span>
                                    </div>

                                    <div className="slots-grid">
                                        {Array.from({ length: 31 }).map((_, index) => {
                                            const isFilled = (activeCarnetDetails.total_slots || 0) > index;
                                            return (
                                                <div
                                                    key={index}
                                                    className={`slot-item ${isFilled ? 'filled' : 'empty'}`}
                                                >
                                                    <div className="slot-tooltip">
                                                        Case {index + 1} : {isFilled ? 'Enregistré' : 'Vide'}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Edit daily mise (available only during first 24 hours for agent) */}
                                {currentUser.role === 'agent' && canEditParam(activeCarnetDetails.created_at) && activeCarnetDetails.status === 'active' && (
                                    <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                                        {!isEditingMise ? (
                                            <button
                                                className="btn btn-secondary"
                                                style={{ width: '100%', fontSize: '12px' }}
                                                onClick={() => {
                                                    setIsEditingMise(true);
                                                    setEditMiseAmount(activeCarnetDetails.daily_mise);
                                                }}
                                            >
                                                <Edit2 size={12} /> Modifier la mise (Sous 24h)
                                            </button>
                                        ) : (
                                            <form onSubmit={handleMiseEdit} style={{ display: 'flex', gap: '8px' }}>
                                                <select
                                                    className="form-control"
                                                    style={{ flexGrow: 1 }}
                                                    value={editMiseAmount}
                                                    onChange={e => setEditMiseAmount(parseInt(e.target.value))}
                                                >
                                                    <option value={500}>500 FC</option>
                                                    <option value={1000}>1 000 FC</option>
                                                    <option value={2000}>2 000 FC</option>
                                                    <option value={3000}>3 000 FC</option>
                                                    <option value={5000}>5 000 FC</option>
                                                    <option value={10000}>10 000 FC</option>
                                                </select>
                                                <button type="submit" className="btn btn-primary" style={{ padding: '6px 12px' }}>Appliquer</button>
                                                <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={() => setIsEditingMise(false)}>Annuler</button>
                                            </form>
                                        )}
                                    </div>
                                )}

                                {/* Add Deposit (Visible to the agent if active) */}
                                {currentUser.role === 'agent' && activeCarnetDetails.status === 'active' && (
                                    <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                                        <h4 style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-medium)', marginBottom: '12px' }}>
                                            Enregistrer un versement
                                        </h4>

                                        <form onSubmit={handleDepositSubmit}>
                                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                                <label className="form-label">Montant à verser (FC)</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    step={activeCarnetDetails.daily_mise}
                                                    min={activeCarnetDetails.daily_mise}
                                                    max={activeCarnetDetails.daily_mise * (31 - (activeCarnetDetails.total_slots || 0))}
                                                    value={depositAmount}
                                                    onChange={e => setDepositAmount(parseInt(e.target.value))}
                                                />
                                                <span style={{ fontSize: '10px', color: 'var(--text-light)', marginTop: '2px' }}>
                                                    Facteur multiple autorisé de {activeCarnetDetails.daily_mise} FC. Max possible : {activeCarnetDetails.daily_mise * (31 - (activeCarnetDetails.total_slots || 0))} FC
                                                </span>
                                            </div>

                                            {/* Quick helper buttons */}
                                            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                                                {[1, 2, 5, 10].map(k => {
                                                    const amt = activeCarnetDetails.daily_mise * k;
                                                    const possibleSlots = 31 - (activeCarnetDetails.total_slots || 0);
                                                    if (k > possibleSlots) return null;
                                                    return (
                                                        <button
                                                            key={k}
                                                            type="button"
                                                            className="btn btn-secondary"
                                                            style={{ padding: '6px 10px', fontSize: '11px', flexGrow: 1 }}
                                                            onClick={() => setDepositAmount(amt)}
                                                        >
                                                            x{k} ({amt})
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <button type="submit" className="btn btn-success" style={{ width: '100%' }}>
                                                Valider versement
                                            </button>
                                        </form>
                                    </div>
                                )}

                                {/* Locked Action: Open Withdrawal Request */}
                                {currentUser.role === 'agent' && activeCarnetDetails.status === 'locked' && (
                                    <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--locked-color)', marginBottom: '12px' }}>
                                            <Lock size={32} />
                                        </div>
                                        <h5 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '4px' }}>
                                            Carnet rempli à 100%
                                        </h5>
                                        <p style={{ fontSize: '12px', color: 'var(--text-light)', marginBottom: '16px' }}>
                                            Les 31 slots sont remplis. Seule action possible : demander le retrait du solde disponible.
                                        </p>

                                        <button
                                            className="btn btn-primary"
                                            style={{ width: '100%', gap: '8px' }}
                                            onClick={handleRequestWithdrawal}
                                        >
                                            Initier la demande de retrait <ArrowRight size={16} />
                                        </button>
                                    </div>
                                )}

                                {/* Archived State indicator */}
                                {activeCarnetDetails.status === 'archived' && (
                                    <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)', textAlign: 'center', color: 'var(--text-light)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--success-color)', marginBottom: '12px' }}>
                                            <CheckCircle size={32} />
                                        </div>
                                        <h5 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '4px' }}>
                                            Carnet archivé et payé
                                        </h5>
                                        <p style={{ fontSize: '11px' }}>
                                            Le solde a été liquidé au client avec déduction de la commission de service.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-light)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                            <FileText size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                            <h3>Sélectionnez un carnet</h3>
                            <p style={{ fontSize: '13px', marginTop: '6px' }}>
                                Cliquez sur un carnet de la liste à gauche pour voir son quadrillage et effectuer des opérations de dépôt ou de retrait.
                            </p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};
