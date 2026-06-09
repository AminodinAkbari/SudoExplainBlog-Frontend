const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface border-t border-border mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-text-secondary">
          <p>© {currentYear} &gt;_ Sudo Explain. All rights reserved.</p>
          <p className="text-accent font-mono">
            &lt;/&gt; Built with Django & React
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
