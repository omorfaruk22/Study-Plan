import Brand from "@/components/site/Brand";
import LiveClocks from "@/components/home/LiveClocks";
import SiteNavigation from "@/components/site/SiteNavigation";

type HeaderProps = {
  owner?: boolean;
  publicMode?: boolean;
};

export default function Header({ owner = false, publicMode = false }: HeaderProps) {
  if (publicMode) {
    return (
      <header className="journal-header">
        <div className="journal-header-inner journal-container">
          <Brand publicMode />
          <div className="journal-header-actions">
            <LiveClocks compact />
            <SiteNavigation owner={owner} publicMode />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="atlas-login-header">
      <div className="atlas-login-header-inner container">
        <Brand />
        <SiteNavigation owner={owner} />
      </div>
    </header>
  );
}
