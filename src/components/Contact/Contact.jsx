import "./Contact.css";

const Contact = (props) => {
    const { name, phone, email } = props;
    return (
        <div className="contact-card">
            <h3 className="contact-card__name">{name}</h3>
            <p className="contact-card__phone">{phone}</p>
            <p className="contact-card__email">{email}</p>
        </div>
    );
};

export default Contact;
