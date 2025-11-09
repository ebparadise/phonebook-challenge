import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Contact from "./components/Contact/Contact";

const FALLBACK_CONTACTS = [
    {
        id: 1,
        name: "Ada Lovelace",
        phone: "(555) 010-0101",
        email: "ada@example.com",
    },
    {
        id: 2,
        name: "Alan Turing",
        phone: "(555) 010-0102",
        email: "alan@example.com",
    },
    {
        id: 3,
        name: "Grace Hopper",
        phone: "(555) 010-0103",
        email: "grace@example.com",
    },
];

const App = () => {
    const [contacts, setContacts] = useState(FALLBACK_CONTACTS);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {}, []);

    const [query, setQuery] = useState("");
    
    // Pagination state - track current page (0-based index)
    const [currentPage, setCurrentPage] = useState(0);

    const [form, setForm] = useState({ name: "", phone: "", email: "" });
    
    function handleSubmit(e) {
        e.preventDefault();
        
        // Check if name is at least 2 characters
        if (form.name.length < 2) {
            return;
        }
        
        // Check if phone is filled in
        if (!form.phone) {
            return;
        }
        
        // Check if email has @ (if email is provided)
        if (form.email && !form.email.includes("@")) {
            return;
        }
        
        // Create new contact with a unique ID
        const maxId = contacts.length > 0 ? Math.max(...contacts.map(c => c.id)) : 0;
        const newContact = {
            id: maxId + 1,
            name: form.name,
            phone: form.phone,
            email: form.email || "",
        };
        
        // Add new contact to the top of the list
        setContacts([newContact, ...contacts]);
        
        // Clear the form
        setForm({ name: "", phone: "", email: "" });
        
        // Go to first page to show the new contact
        setCurrentPage(0);
    }
    
    // Show one contact at a time - get the contact at the current page number
    const currentContact = contacts[currentPage];

    return (
        <main className="page" data-testid="page-root">
            <header className="page__header">
                <h1 className="page__title">Phonebook Challenge</h1>
                <p className="page__subtitle">Build a simple contact directory</p>
            </header>

            <section className="search" aria-labelledby="search-heading">
                <h2 id="search-heading">Search Contacts</h2>
                <div className="search__controls">
                    <label htmlFor="search-input">Search</label>
                    <input
                        id="search-input"
                        type="search"
                        placeholder="Search by name or phone"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        data-testid="search-input"
                    />
                </div>

                <p className="search__results" data-testid="results-count">
                    Showing {contacts.length}{" "}
                    {contacts.length === 1 ? "result" : "results"}
                    {loading ? " (loading...)" : ""}
                    {error ? ` (error: ${error})` : ""}
                </p>
            </section>

            <section className="contacts" aria-labelledby="contacts-heading">
                <h2 id="contacts-heading">Contacts</h2>
                {currentContact ? (
                    <div className="contacts__pagination">
                        <Contact 
                            name={currentContact.name}
                            phone={currentContact.phone}
                            email={currentContact.email}
                        />
                        <div className="pagination__controls">
                            <button
                                className="btn"
                                type="button"
                                onClick={() => setCurrentPage(currentPage - 1)}
                                disabled={currentPage === 0}
                            >
                                Previous
                            </button>
                            <span className="pagination__info">
                                Page {currentPage + 1} of {contacts.length}
                            </span>
                            <button
                                className="btn"
                                type="button"
                                onClick={() => setCurrentPage(currentPage + 1)}
                                disabled={currentPage === contacts.length - 1}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                ) : (
                    <p>No contacts to display</p>
                )}
            </section>

            <section className="form" aria-labelledby="form-heading">
                <h2 id="form-heading">Add a Contact</h2>
                <form className="form__body" onSubmit={handleSubmit} noValidate>
                    <div className="field">
                        <label htmlFor="name">Name</label>
                        <input
                            id="name"
                            name="name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                            minLength={2}
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="phone">Phone</label>
                        <input
                            id="phone"
                            name="phone"
                            inputMode="tel"
                            placeholder="(555) 555-5555"
                            value={form.phone}
                            onChange={(e) =>
                                setForm({ ...form, phone: e.target.value })
                            }
                            required
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={(e) =>
                                setForm({ ...form, email: e.target.value })
                            }
                        />
                    </div>
                    <div className="form__actions">
                        <button className="btn" type="submit" data-testid="btn-add">
                            Add Contact
                        </button>
                    </div>
                </form>
            </section>

            <footer className="page__footer">
                <small>
                    Starter provided. Complete tasks per README and make this page
                    shine.
                </small>
            </footer>
        </main>
    );
};

export default App;
