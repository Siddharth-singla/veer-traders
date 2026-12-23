import Store from "../app/store";
import Dashboard from "../app/owner/panel";
import Inbox from "../app/owner/inbox";
import Login from "../app/sign-in/login";
import { Logo } from "../app/shop-ui";
import Missing from "../app/not-found";
import CatalogSync from "../app/catalog-sync";
import { Address } from "./navigation";
import AnalyticsChoice from "./analytics";
export function View({ page, props, url }: any) {
  let content;
  if (page === "owner")
    content = (
      <div className="site desk">
        <header>
          <div className="bar">
            <Logo />
            <a href="/products">View catalogue ↗</a>
          </div>
        </header>
        <main>
          <Inbox messages={props.messages} />
          <Dashboard initial={props.initial} />
        </main>
      </div>
    );
  else if (page === "sign-in")
    content = (
      <div className="site desk">
        <main>
          <Login first={false} setup={false} />
        </main>
      </div>
    );
  else if (page === "missing") content = <Missing />;
  else
    content = (
      <>
        <CatalogSync version={props.version} />
        <Store {...props.shop} />
        {props.analyticsId && <AnalyticsChoice id={props.analyticsId} />}
      </>
    );
  return <Address.Provider value={url}>{content}</Address.Provider>;
}
