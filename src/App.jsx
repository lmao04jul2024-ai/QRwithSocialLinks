import React, { useState, useEffect } from 'react';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import './App.css';

// --- vCard & Social Link Helpers ---

function buildVCardString(contact) {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
  
  if (contact.name) lines.push(`N:${contact.name.split(' ').reverse().join(';')}`);
  if (contact.name) lines.push(`FN:${contact.name}`);
  
  if (contact.phone) lines.push(`TEL:${contact.phone}`);
  if (contact.email) lines.push(`EMAIL:${contact.email}`);
  if (contact.organization) lines.push(`ORG:${contact.organization}`);
  if (contact.website) lines.push(`URL:${contact.website}`);
  
  if (contact.facebook) lines.push(`URL;TYPE=Facebook:${contact.facebook}`);
  if (contact.whatsapp) lines.push(`TEL;TYPE=WhatsApp:${contact.whatsapp}`);
  if (contact.linkedin) lines.push(`URL;TYPE=LinkedIn:${contact.linkedin}`);
  if (contact.tiktok) lines.push(`URL;TYPE=TikTok:${contact.tiktok}`);
  if (contact.instagram) lines.push(`URL;TYPE=Instagram:${contact.instagram}`);
  
  lines.push('END:VCARD');
  return lines.join('\n');
}

function vCardToJSON(vcard) {
  const contact = { 
    name: '', phone: '', email: '', organization: '', website: '',
    facebook: '', whatsapp: '', linkedin: '', tiktok: '', instagram: ''
  };
  const lines = vcard.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('N:')) {
      const parts = line.substring(2).split(';');
      contact.name = [parts[2], parts[1], parts[0]].filter(Boolean).join(' ');
    } else if (line.startsWith('FN:')) {
      contact.name = line.substring(3);
    } else if (line.startsWith('TEL:') && !line.includes('WhatsApp')) {
      contact.phone = line.substring(4);
    } else if (line.startsWith('TEL;TYPE=WhatsApp:')) {
      contact.whatsapp = line.substring(18);
    } else if (line.startsWith('EMAIL:')) {
      contact.email = line.substring(6);
    } else if (line.startsWith('ORG:')) {
      contact.organization = line.substring(4);
    } else if (line.startsWith('URL:') && !line.includes('TYPE=')) {
      contact.website = line.substring(4);
    } else if (line.startsWith('URL;TYPE=Facebook:')) {
      contact.facebook = line.substring(18);
    } else if (line.startsWith('URL;TYPE=LinkedIn:')) {
      contact.linkedin = line.substring(18);
    } else if (line.startsWith('URL;TYPE=TikTok:')) {
      contact.tiktok = line.substring(16);
    } else if (line.startsWith('URL;TYPE=Instagram:')) {
      contact.instagram = line.substring(19);
    }
  }
  return contact;
}

// --- Local Storage Service ---

const StorageService = {
  KEY: 'qr_contacts_history_tabs',
  
  init() {
    if (!localStorage.getItem(this.KEY)) {
      localStorage.setItem(this.KEY, JSON.stringify([]));
    }
  },
  
  getContacts() {
    const data = localStorage.getItem(this.KEY);
    return data ? JSON.parse(data) : [];
  },
  
  saveContact(contact) {
    const contacts = this.getContacts();
    contacts.push(contact);
    localStorage.setItem(this.KEY, JSON.stringify(contacts));
  },
  
  deleteContact(name) {
    const contacts = this.getContacts();
    const filtered = contacts.filter((c) => c.name !== name);
    localStorage.setItem(this.KEY, JSON.stringify(filtered));
  }
};

// --- Sub-components ---

function ContactInput({ label, name, value, onChange, placeholder, required = false, error }) {
  return (
    <div className="input-group">
      <label htmlFor={name} className="input-label">
        {label} {required && <span className="required">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`input-field ${error ? 'input-error' : ''}`}
        required={required}
      />
      {error && <span className="input-error-message">{error}</span>}
    </div>
  );
}

function Button({ children, onClick, variant = 'primary', className = '', type = 'button' }) {
  const variants = {
    primary: 'btn--primary',
    secondary: 'btn--secondary',
    ghost: 'btn--ghost',
  };
  
  return (
    <button
      type={type}
      className={`btn ${variants[variant] || variants.primary} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Screen({ title, children }) {
  return (
    <div className="screen">
      <h1 className="screen-title">{title}</h1>
      {children}
    </div>
  );
}

function QRPreview({ data, size = 256 }) {
  return (
    <div className="qr-preview-container">
      <div className="qr-wrapper">
        {data ? <QRCode value={data} size={size} level="H" /> : <p>No data to preview</p>}
      </div>
    </div>
  );
}

// Contact Detail view rendered when viewing a saved contact or simulating a QR scan click
function ContactDetailView({ contact, onBack }) {
  const formatUrl = (url, prefix = '') => {
    if (!url) return '#';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${prefix}${url}`;
  };

  return (
    <div className="screen">
      <Button variant="ghost" onClick={onBack} style={{ marginBottom: '16px' }}>← Back</Button>
      <div className="form-container" style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#1E293B', margin: '0 0 4px 0' }}>{contact.name}</h2>
        {contact.organization && <p style={{ color: '#64748B', margin: '0 0 16px 0', fontSize: '14px' }}>{contact.organization}</p>}
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '20px 0', textAlign: 'left' }}>
          {contact.phone && <a href={`tel:${contact.phone}`} className="input-field" style={{ textDecoration: 'none', display: 'block' }}>📞 {contact.phone}</a>}
          {contact.email && <a href={`mailto:${contact.email}`} className="input-field" style={{ textDecoration: 'none', display: 'block' }}>📧 {contact.email}</a>}
          {contact.website && <a href={formatUrl(contact.website, 'https://')} target="_blank" rel="noreferrer" className="input-field" style={{ textDecoration: 'none', display: 'block' }}>🌐 {contact.website}</a>}
        </div>

        <h3 style={{ fontSize: '14px', textTransform: 'uppercase', color: '#4F46E5', margin: '20px 0 12px 0' }}>Social Profiles</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
          {contact.instagram && (
            <a href={formatUrl(contact.instagram, 'https://instagram.com/')} target="_blank" rel="noreferrer" className="btn btn--secondary" style={{ textDecoration: 'none' }}>
              📷 Instagram
            </a>
          )}
          {contact.tiktok && (
            <a href={formatUrl(contact.tiktok, 'https://twitter.com/')} target="_blank" rel="noreferrer" className="btn btn--secondary" style={{ textDecoration: 'none' }}>
              ✖️ Twitter/X
            </a>
          )}
          {contact.linkedin && (
            <a href={formatUrl(contact.linkedin, 'https://linkedin.com/in/')} target="_blank" rel="noreferrer" className="btn btn--secondary" style={{ textDecoration: 'none' }}>
              💼 LinkedIn
            </a>
          )}
          {contact.facebook && (
            <a href={formatUrl(contact.facebook, 'https://facebook.com/')} target="_blank" rel="noreferrer" className="btn btn--secondary" style={{ textDecoration: 'none' }}>
              📘 Facebook
            </a>
          )}
          {contact.whatsapp && (
            <a href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="btn btn--secondary" style={{ textDecoration: 'none', gridColumn: 'span 2' }}>
              💬 WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactCard({ contact, onView, onEdit, onDelete }) {
  return (
    <article className="contact-card" onClick={onView} style={{ cursor: 'pointer' }}>
      <div className="contact-card-content">
        <h3 className="contact-name">{contact.name}</h3>
        <div className="contact-details">
          {contact.phone && <span>📞 {contact.phone}</span>}
          {contact.email && <span>📧 {contact.email}</span>}
        </div>
      </div>
      <div className="contact-actions" onClick={(e) => e.stopPropagation()}>
        <Button variant="secondary" onClick={onView}>View Details</Button>
        <Button variant="secondary" onClick={() => onEdit(contact)}>Edit</Button>
        <Button variant="ghost" onClick={() => onDelete(contact.name)}>Delete</Button>
      </div>
    </article>
  );
}

function Toast({ message, isVisible, onClose }) {
  return (
    <div className={`toast ${isVisible ? 'toast--visible' : 'toast--hidden'}`} onClick={onClose}>
      {message}
    </div>
  );
}

// --- Main App Component ---

function App() {
  const [currentTab, setCurrentTab] = useState('create'); // tabs: 'create', 'history'
  const [selectedContact, setSelectedContact] = useState(null); // Used for viewing specific contact details
  const [contactsList, setContactsList] = useState([]);
  
  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    organization: '',
    website: '',
    facebook: '',
    whatsapp: '',
    linkedin: '',
    tiktok: '',
    instagram: '',
  });
  
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState({ show: false, message: '' });
  const [qrData, setQrData] = useState('');

  useEffect(() => {
    StorageService.init();
    setContactsList(StorageService.getContacts());
  }, []);

  const handleGenerateVCard = () => {
    if (validateForm()) {
      const vcard = buildVCardString(contact);
      setQrData(vcard);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!contact.name.trim()) newErrors.name = 'Full Name is required';
    if (!contact.phone.trim()) newErrors.phone = 'Phone is required';
    if (!contact.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
      newErrors.email = 'Valid email required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setContact((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSave = () => {
    if (validateForm()) {
      const vcard = buildVCardString(contact);
      setQrData(vcard);
      
      const jsonContact = vCardToJSON(vcard);
      StorageService.saveContact(jsonContact);
      setContactsList(StorageService.getContacts());
      
      setToast({ show: true, message: 'Contact saved!' });
      setTimeout(() => setToast({ show: false, message: '' }), 2000);
    }
  };

  const handleEdit = (savedContact) => {
    setContact(savedContact);
    setQrData(buildVCardString(savedContact));
    setSelectedContact(null);
    setCurrentTab('create');
  };

  const handleDelete = (name) => {
    StorageService.deleteContact(name);
    setContactsList(StorageService.getContacts());
    setToast({ show: true, message: 'Contact deleted!' });
    setTimeout(() => setToast({ show: false, message: '' }), 2000);
  };

  return (
    <div className="app-container">
      {/* Navigation Tabs */}
      <nav className="app-nav">
        <Button 
          variant={currentTab === 'create' && !selectedContact ? 'primary' : 'ghost'} 
          onClick={() => { setSelectedContact(null); setCurrentTab('create'); }}
        >
          Create
        </Button>
        <Button 
          variant={currentTab === 'history' && !selectedContact ? 'primary' : 'ghost'} 
          onClick={() => { setSelectedContact(null); setCurrentTab('history'); }}
        >
          History
        </Button>
      </nav>

      {/* Render Contact Detail view if a contact is selected, otherwise render active tab */}
      {selectedContact ? (
        <ContactDetailView contact={selectedContact} onBack={() => setSelectedContact(null)} />
      ) : (
        <>
          {currentTab === 'create' && (
            <Screen title="QRwithSocialLinks">
              <div className="form-container">
                <h3 style={{ fontSize: '14px', textTransform: 'uppercase', color: '#4F46E5', margin: '0 0 8px 0' }}>vCard Details</h3>
                <ContactInput label="Full Name" name="name" value={contact.name} onChange={handleInputChange} required error={errors.name} placeholder="John Doe" />
                <ContactInput label="Phone Number" name="phone" value={contact.phone} onChange={handleInputChange} required error={errors.phone} placeholder="+1 234 567 890" />
                <ContactInput label="Email Address" name="email" value={contact.email} onChange={handleInputChange} required error={errors.email} placeholder="email@example.com" />
                <ContactInput label="Company" name="organization" value={contact.organization} onChange={handleInputChange} placeholder="Company Name" />
                <ContactInput label="Portfolio / Website" name="website" value={contact.website} onChange={handleInputChange} placeholder="yourwebsite.com" />
                
                <h3 style={{ fontSize: '14px', textTransform: 'uppercase', color: '#4F46E5', margin: '16px 0 8px 0' }}>Social Links</h3>
                <ContactInput label="Instagram" name="instagram" value={contact.instagram} onChange={handleInputChange} placeholder="instagram.com/username" />
                <ContactInput label="Twitter / X" name="tiktok" value={contact.tiktok} onChange={handleInputChange} placeholder="twitter.com/username" />
                <ContactInput label="LinkedIn" name="linkedin" value={contact.linkedin} onChange={handleInputChange} placeholder="linkedin.com/in/username" />
                <ContactInput label="Facebook" name="facebook" value={contact.facebook} onChange={handleInputChange} placeholder="facebook.com/username" />
                <ContactInput label="WhatsApp" name="whatsapp" value={contact.whatsapp} onChange={handleInputChange} placeholder="+1 234 567 890" />

                <div className="button-group">
                  <Button onClick={handleSave} variant="primary">Save & Generate</Button>
                  <Button onClick={handleGenerateVCard} variant="secondary">Preview QR</Button>
                </div>
              </div>
              
              {qrData && (
                <div className="qr-section">
                  <QRPreview data={qrData} />
                </div>
              )}
            </Screen>
          )}

          {currentTab === 'history' && (
            <Screen title="Saved Contacts">
              <div className="contacts-list">
                {contactsList.length === 0 ? (
                  <p style={{ color: '#64748B' }}>No saved contacts found.</p>
                ) : (
                  contactsList.map((c, idx) => (
                    <ContactCard 
                      key={idx} 
                      contact={c} 
                      onView={() => setSelectedContact(c)} 
                      onEdit={handleEdit} 
                      onDelete={handleDelete} 
                    />
                  ))
                )}
              </div>
            </Screen>
          )}
        </>
      )}

      <Toast message={toast.message} isVisible={toast.show} onClose={() => setToast({ show: false, message: '' })} />
    </div>
  );
}

export default App;