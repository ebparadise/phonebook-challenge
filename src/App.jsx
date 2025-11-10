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

    useEffect(() => {
        let isMounted = true;

        async function loadContacts() {
            setLoading(true);
            try {
                const response = await fetch("/data/contacts.json");
                if (!response.ok) {
                    throw new Error(`Request failed with status ${response.status}`);
                }
                const data = await response.json();

                if (isMounted && Array.isArray(data) && data.length > 0) {
                    setContacts(data);
                    setError(null);
                } else if (isMounted) {
                    setContacts(FALLBACK_CONTACTS);
                    setError("No contacts found. Showing starter contacts instead.");
                }
            } catch (fetchError) {
                if (isMounted) {
                    setContacts(FALLBACK_CONTACTS);
                    setError("Could not load contacts. Showing starter contacts instead.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadContacts();

        return () => {
            isMounted = false;
        };
    }, []);

    const [query, setQuery] = useState("");
    
    const [currentPage, setCurrentPage] = useState(0);
    const [form, setForm] = useState({ name: "", phone: "", email: "" });
    const [formErrors, setFormErrors] = useState({});
    
    const normalizedQuery = query.trim().toLowerCase();
    const digitsQuery = normalizedQuery.replace(/\D/g, "");

    const filteredContacts = useMemo(() => {
        if (!normalizedQuery) {
            return contacts;
        }

        return contacts.filter((contact) => {
            const nameMatch = contact.name.toLowerCase().includes(normalizedQuery);
            const phoneDigits = contact.phone.replace(/\D/g, "");
            const phoneMatch =
                digitsQuery.length > 0
                    ? phoneDigits.includes(digitsQuery)
                    : contact.phone.toLowerCase().includes(normalizedQuery);
            return nameMatch || phoneMatch;
        });
    }, [contacts, normalizedQuery, digitsQuery]);

    useEffect(() => {
        if (currentPage >= filteredContacts.length && filteredContacts.length > 0) {
            setCurrentPage(0);
        }
    }, [filteredContacts.length, currentPage]);

    function handleSubmit(e) {
        e.preventDefault();

        const trimmedName = form.name.trim();
        const trimmedPhone = form.phone.trim();
        const trimmedEmail = form.email.trim();

        const errors = {};

        if (trimmedName.length < 2) {
            errors.name = "Name must be at least 2 characters.";
        }

        if (!trimmedPhone) {
            errors.phone = "Phone number is required.";
        }

        if (trimmedEmail && !trimmedEmail.includes("@")) {
            errors.email = "Email must include @.";
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        const newContact = {
            id: Date.now(),
            name: trimmedName,
            phone: trimmedPhone,
            email: trimmedEmail,
        };

        setContacts((prev) => [newContact, ...prev]);
        setForm({ name: "", phone: "", email: "" });
        setFormErrors({});
        setCurrentPage(0);
    }

    const totalResults = filteredContacts.length;
    const currentContact = filteredContacts[currentPage];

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
                    Showing {totalResults}{" "}
                    {totalResults === 1 ? "result" : "results"}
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
                                Page {currentPage + 1} of {totalResults}
                            </span>
                            <button
                                className="btn"
                                type="button"
                                onClick={() => setCurrentPage(currentPage + 1)}
                                disabled={currentPage >= totalResults - 1}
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
                            onChange={(e) => {
                                setForm({ ...form, name: e.target.value });
                                if (formErrors.name) {
                                    setFormErrors((prev) => {
                                        const { name, ...rest } = prev;
                                        return rest;
                                    });
                                }
                            }}
                            required
                            minLength={2}
                        />
                        {formErrors.name ? (
                            <span className="field__error" role="alert">
                                {formErrors.name}
                            </span>
                        ) : null}
                    </div>
                    <div className="field">
                        <label htmlFor="phone">Phone</label>
                        <input
                            id="phone"
                            name="phone"
                            inputMode="tel"
                            placeholder="(555) 555-5555"
                            value={form.phone}
                            onChange={(e) => {
                                setForm({ ...form, phone: e.target.value });
                                if (formErrors.phone) {
                                    setFormErrors((prev) => {
                                        const { phone, ...rest } = prev;
                                        return rest;
                                    });
                                }
                            }}
                            required
                        />
                        {formErrors.phone ? (
                            <span className="field__error" role="alert">
                                {formErrors.phone}
                            </span>
                        ) : null}
                    </div>
                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={(e) => {
                                setForm({ ...form, email: e.target.value });
                                if (formErrors.email) {
                                    setFormErrors((prev) => {
                                        const { email, ...rest } = prev;
                                        return rest;
                                    });
                                }
                            }}
                        />
                        {formErrors.email ? (
                            <span className="field__error" role="alert">
                                {formErrors.email}
                            </span>
                        ) : null}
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
