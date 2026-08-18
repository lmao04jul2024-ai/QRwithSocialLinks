import React, { useState, useEffect } from 'react';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import './App.css';

// --- Local Storage Service ---

const StorageService = {
  KEY: 'qr_contacts_history_url_routing',
  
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
    // Add unique ID if not present
    if (!contact.id) {
      contact.id = Date.now().toString();
    }
    const index = contacts.findIndex(c => c.id === contact.id);
    if (index >= 0) {
      contacts[index] = contact;
    } else {
      contacts.push(contact);
    }
    localStorage.setItem(this.KEY, JSON.stringify(contacts));
    return contact.id;
  },
  
  getContactById(id) {
    const contacts = this.getContacts();
    return contacts.find(c => c.id === id);
  },
  
  deleteContact(id) {
    const contacts = this.getContacts();
    const filtered = contacts.filter((c) => c.id !== id);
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

// Dedicated Contact Detail Page for viewing and social link actions
function ContactDetailView({ contact, onBack }) {
  const formatUrl = (url, prefix = '') => {
    if (!url) return '#';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${prefix}${url}`;
  };

  return (
    <div className="screen">
      {onBack && <Button variant="ghost" onClick={onBack} style={{ marginBottom: '16px' }}>← Back</Button>}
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
        <Button variant="ghost" onClick={() => onDelete(contact.id)}>Delete</Button>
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
  const [currentTab, setCurrentTab] = useState('create'); 
  const [viewedContact, setViewedContact] = useState(null); 
  const [contactsList, setContactsList] = useState([]);
  
  const [contact, setContact] = useState({
    id: '',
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

    // Check if URL contains query parameter like ?view=contact_id
    const params = new URLSearchParams(window.location.search);
    const contactId = params.get('view');
    if (contactId) {
      const found = StorageService.getContactById(contactId);
      if (found) {
        setViewedContact(found);
      }
    }
  }, []);

  const VIEW_ONLY_BASE_URL = 'https://lmao04jul2024-ai.github.io/QRwithSocialLinksViewOnly/';

  const handleGenerateQR = () => {
    if (validateForm()) {
      // Encode the current contact info directly into the URL query parameters
      const contactDataEncoded = encodeURIComponent(JSON.stringify(contact));
      const targetUrl = `${VIEW_ONLY_BASE_URL}?data=${contactDataEncoded}`;
      setQrData(targetUrl);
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
      const savedId = StorageService.saveContact(contact);
      setContact(prev => ({ ...prev, id: savedId }));
      setContactsList(StorageService.getContacts());
      
      // Generate QR code pointing to your view-only app URL with the contact data
      const contactDataEncoded = encodeURIComponent(JSON.stringify({ ...contact, id: savedId }));
      const targetUrl = `${VIEW_ONLY_BASE_URL}?data=${contactDataEncoded}`;
      setQrData(targetUrl);
      
      setToast({ show: true, message: 'Contact saved!' });
      setTimeout(() => setToast({ show: false, message: '' }), 2000);
    }
  };

  const handleEdit = (savedContact) => {
    setContact(savedContact);
    const targetUrl = `${window.location.origin}${window.location.pathname}?view=${savedContact.id}`;
    setQrData(targetUrl);
    setViewedContact(null);
    setCurrentTab('create');
  };

  const handleDelete = (id) => {
    StorageService.deleteContact(id);
    setContactsList(StorageService.getContacts());
    setToast({ show: true, message: 'Contact deleted!' });
    setTimeout(() => setToast({ show: false, message: '' }), 2000);
  };

  // If a contact is being viewed via URL query parameter scan or clicking history
  if (viewedContact) {
    return (
      <div className="app-container">
        <ContactDetailView 
          contact={viewedContact} 
          onBack={window.location.search.includes('view=') ? null : () => setViewedContact(null)} 
        />
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Navigation Tabs */}
      <nav className="app-nav">
        <Button 
          variant={currentTab === 'create' ? 'primary' : 'ghost'} 
          onClick={() => setCurrentTab('create')}
        >
          Create
        </Button>
        <Button 
          variant={currentTab === 'history' ? 'primary' : 'ghost'} 
          onClick={() => setCurrentTab('history')}
        >
          History
        </Button>
      </nav>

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
              <Button onClick={handleGenerateQR} variant="secondary">Preview QR</Button>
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
              contactsList.map((c) => (
                <ContactCard 
                  key={c.id} 
                  contact={c} 
                  onView={() => setViewedContact(c)} 
                  onEdit={handleEdit} 
                  onDelete={handleDelete} 
                />
              ))
            )}
          </div>
        </Screen>
      )}

      <Toast message={toast.message} isVisible={toast.show} onClose={() => setToast({ show: false, message: '' })} />
    </div>
  );
}

export default App;