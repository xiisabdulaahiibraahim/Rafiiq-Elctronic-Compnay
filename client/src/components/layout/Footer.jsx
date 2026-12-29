export default function Footer({ brand }) {
  return (
    <footer className="bg-maroon text-white">
      <div className="shell py-10 leading-relaxed">
        <p className="font-bold">{brand.footerText || brand.siteName}</p>
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
