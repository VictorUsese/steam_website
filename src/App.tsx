import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  FaFacebookF,
  FaTiktok,
  FaXTwitter,
  FaWhatsapp,
  FaEnvelope,
  FaPhone
} from 'react-icons/fa6';
import type { CartItem, Product } from "./types/store";
import { categories } from "./types/store";
import { getProductById, products } from "./services/productService";
import {
  loadCart,
  loadWishlist,
  saveCart,
  saveWishlist,
} from "./services/storePersistence";

const photo = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;
const money = (n: number) => `₦${n.toLocaleString("en-NG")}`;
type Modal = "cart" | "search" | "checkout" | "about" | "contact" | null;

function App() {
  const [route, setRoute] = useState("home");
  const [modal, setModal] = useState<Modal>(null);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [wishes, setWishes] = useState<number[]>(loadWishlist);
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [mobile, setMobile] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  const [notice, setNotice] = useState("");
  useEffect(() => saveCart(cart), [cart]);
  useEffect(() => saveWishlist(wishes), [wishes]);
  const list = useMemo(() => {
    let a = products.filter(
      (p) =>
        (category === "All" ||
          (category === "New Arrivals"
            ? p.badge === "NEW"
            : p.cat === category)) &&
        (!query ||
          `${p.name} ${p.cat} ${p.color}`
            .toLowerCase()
            .includes(query.toLowerCase())),
    );
    if (sort === "price-low") a.sort((x, y) => x.price - y.price);
    if (sort === "price-high") a.sort((x, y) => y.price - x.price);
    if (sort === "name") a.sort((x, y) => x.name.localeCompare(y.name));
    if (sort === "popular") a.sort((x, y) => y.popularity - x.popularity);
    if (sort === "newest")
      a.sort((x, y) => y.createdAt.localeCompare(x.createdAt));
    if (sort === "featured")
      a.sort((x, y) => Number(y.featured) - Number(x.featured));
    return a;
  }, [category, query, sort]);
  const count = cart.reduce((n, c) => n + c.qty, 0),
    subtotal = cart.reduce(
      (n, c) => n + (getProductById(c.id)?.price || 0) * c.qty,
      0,
    );
  const go = (r: string) => {
    setRoute(r);
    setMobile(false);
    setSelected(null);
    setModal(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const add = (p: Product, s = p.sizes[0], amount = 1, color = p.color) => {
    if (!s) {
      setNotice("Choose a size first");
      return;
    }
    setCart((prev) => {
      const found = prev.find(
        (x) => x.id === p.id && x.size === s && x.color === color,
      );
      return found
        ? prev.map((x) =>
            x.id === p.id && x.size === s && x.color === color
              ? { ...x, qty: x.qty + amount }
              : x,
          )
        : [...prev, { id: p.id, size: s, color, qty: amount }];
    });
    setNotice(`${p.name} added to your bag`);
    setTimeout(() => setNotice(""), 2400);
  };
  const changeQty = (id: number, s: string, d: number, color?: string) =>
    setCart((prev) =>
      prev
        .map((x) =>
          x.id === id && x.size === s && (!color || x.color === color)
            ? { ...x, qty: x.qty + d }
            : x,
        )
        .filter((x) => x.qty > 0),
    );
  const openProduct = (p: Product) => {
    setSelected(p);
    setSize(p.sizes[0]);
    setColor(p.color);
    setQty(1);
  };
  const ProductCard = ({ p, index = 0 }: { p: Product; index?: number }) => (
    <article
      className="product-card"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <button
        className="product-image"
        onClick={() => openProduct(p)}
        aria-label={`View ${p.name}`}
      >
        <img src={p.image} loading="lazy" alt={p.name} />
        {p.badge && <span className="badge">{p.badge}</span>}
        <span
          className="quick-add"
          onClick={(e) => {
            e.stopPropagation();
            openProduct(p);
          }}
        >
          QUICK VIEW <ArrowUpRight size={14} />
        </span>
      </button>
      <button
        className={`wish ${wishes.includes(p.id) ? "saved" : ""}`}
        onClick={() =>
          setWishes((w) =>
            w.includes(p.id) ? w.filter((i) => i !== p.id) : [...w, p.id],
          )
        }
        aria-label="Toggle wishlist"
      >
        <Heart
          size={17}
          fill={wishes.includes(p.id) ? "currentColor" : "none"}
        />
      </button>
      <button className="product-info" onClick={() => openProduct(p)}>
        <span>
          <span className="product-name">{p.name}</span>
          <span className="product-cat">
            {p.cat} · {p.color}
          </span>
        </span>
        <strong>{money(p.price)}</strong>
      </button>
    </article>
  );
  const Grid = ({
    heading,
    sub = "",
    items = products,
  }: {
    heading: string;
    sub?: string;
    items?: Product[];
  }) => {
    const shown = items.filter(
      (p) =>
        (category === "All" ||
          (category === "New Arrivals"
            ? p.badge === "NEW"
            : p.cat === category)) &&
        (!query ||
          `${p.name} ${p.cat} ${p.color}`
            .toLowerCase()
            .includes(query.toLowerCase())),
    );
    return (
      <section className="shop-section section-pad" id="shop">
        <div className="section-head">
          <div>
            <span className="eyebrow">THE STEAM SELECTION</span>
            <h2>{heading}</h2>
            {sub && <p className="muted">{sub}</p>}
          </div>
          <div className="filter-actions">
            <label className="sort-label">
              <SlidersHorizontal size={15} />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Featured</option>
                <option value="popular">Popularity</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
          </div>
        </div>
        <div className="category-row">
          {categories.map((c) => (
            <button
              key={c}
              className={category === c ? "active" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        {shown.length ? (
          <div className="product-grid">
            {shown.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No pieces found. Try another search or category.
          </div>
        )}
        <div className="center">
          <button className="text-link" onClick={() => setCategory("All")}>
            EXPLORE ALL PIECES <ArrowRight size={16} />
          </button>
        </div>
      </section>
    );
  };
  const ProductModal = () =>
    selected ? (
      <div className="overlay" onClick={() => setSelected(null)}>
        <section className="product-modal" onClick={(e) => e.stopPropagation()}>
          <button className="close" onClick={() => setSelected(null)}>
            <X />
          </button>
          <div className="modal-image">
            <img src={selected.image} alt={selected.name} />
          </div>
          <div className="modal-copy">
            <span className="eyebrow">
              {selected.cat.toUpperCase()} · STEAM STUDIO
            </span>
            <h2>{selected.name}</h2>
            <strong className="modal-price">{money(selected.price)}</strong>
            <p>{selected.description}</p>
            {(selected.colors || [selected.color]).length > 1 && (
              <>
                <div className="size-head">
                  <span>COLOUR — {color.toUpperCase()}</span>
                </div>
                <div className="size-buttons">
                  {(selected.colors || [selected.color]).map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={color === c ? "chosen" : ""}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="size-head">
              <span>SELECT SIZE</span>
              {selected.sizes.length > 1 && <button>SIZE GUIDE</button>}
            </div>
            <div className="size-buttons">
              {selected.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={size === s ? "chosen" : ""}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="size-head">
              <span>QUANTITY</span>
              <div className="quantity">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>
                  <Minus size={14} />
                </button>
                {qty}
                <button onClick={() => setQty(qty + 1)}>
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <button
              className="button dark full"
              onClick={() => {
                add(selected, size, qty, color);
                setSelected(null);
                setModal("cart");
              }}
            >
              ADD TO BAG — {money(selected.price * qty)}{" "}
              <ShoppingBag size={16} />
            </button>
            <button
              className="text-link modal-wishlist"
              onClick={() =>
                setWishes((w) =>
                  w.includes(selected.id)
                    ? w.filter((i) => i !== selected.id)
                    : [...w, selected.id],
                )
              }
            >
              <Heart size={15} />{" "}
              {wishes.includes(selected.id)
                ? "SAVED TO WISHLIST"
                : "SAVE TO WISHLIST"}
            </button>
            <p className="detail-note">
              Complimentary delivery on orders over ₦100,000. Easy 7-day
              returns.
            </p>
          </div>
        </section>
      </div>
    ) : null;
  const Header = () => (
    <>
      <div className="announcement">
        THE NEW FREQUENCY — DROP 01 / NOW LIVE <ArrowRight size={13} />
      </div>
      <header className="site-header">
        <button
          className="mobile-menu"
          onClick={() => setMobile(!mobile)}
          aria-label="Open menu"
        >
          {mobile ? <X /> : <Menu />}
        </button>
        <nav className={`nav-left ${mobile ? "show" : ""}`}>
          <button onClick={() => go("shop")}>SHOP</button>
          <button
            onClick={() => {
              setCategory("New Arrivals");
              go("shop");
            }}
          >
            NEW ARRIVALS
          </button>
          <button onClick={() => go("about")}>OUR STORY</button>
        </nav>
        <button
          className="brand-mark"
          onClick={() => go("home")}
          aria-label="STEAM home"
        >
          <img
            src="/brand/main%20icon%20black.webp"
            alt="STEAM"
            className="brand-logo"
            />
        </button>
        <nav className="nav-right">
          <button onClick={() => setModal("search")}>
            <Search size={18} />
            <span>SEARCH</span>
          </button>
          <button onClick={() => go("wishlist")}>
            <Heart size={18} />
            <span>SAVED ({wishes.length})</span>
          </button>
          <button onClick={() => setModal("cart")}>
            <ShoppingBag size={18} />
            <span>BAG ({count})</span>
          </button>
        </nav>
      </header>
    </>
  );
  const Newsletter = () => (
    <section className="newsletter">
      <span className="eyebrow">A GOOD THING IN YOUR INBOX</span>
      <h2>
        Find your own
        <br />
        <em>good thing.</em>
      </h2>
      <p>
        Thoughtful notes on new arrivals, considered style and the things that
        matter.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setNotice("You’re on the list. Talk soon.");
          setTimeout(() => setNotice(""), 2500);
        }}
      >
        <input
          type="email"
          placeholder="Your email address"
          required
          aria-label="Email address"
        />
        <button type="submit">
          JOIN US <ArrowRight size={15} />
        </button>
      </form>
      <small>
        By subscribing, you agree to receive occasional notes from STEAM.
      </small>
    </section>
  );
  const Footer = () => (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <img
            src="/brand/main%20icon%20black.webp"
            alt="STEAM"
            />
          <p>
            Good things to wear.
            <br />
            Made for wherever you’re going.
          </p>
        </div>
        <div>
          <span className="eyebrow">EXPLORE</span>
          <button onClick={() => go("shop")}>Shop all</button>
          <button onClick={() => go("shop")}>New arrivals</button>
          <button onClick={() => go("about")}>Our story</button>
        </div>
        <div>
          <span className="eyebrow">HERE TO HELP</span>
          <button onClick={() => go("contact")}>Contact us</button>
          <button onClick={() => go("contact")}>Shipping & returns</button>
          <button onClick={() => setModal("cart")}>Your bag</button>
        </div>
        <div>
          <span className="eyebrow">FOLLOW THE GOOD</span>
          <div className="social-links">
                <a
                    href="https://www.facebook.com/share/1EY1uNT2Em/?mibextid=wwXIfr"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                >
                    <FaFacebookF />
                </a>

                <a
                    href="https://tiktok.com/@steam_wear"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="TikTok"
                >
                    <FaTiktok />
                </a>

                <a
                    href="https://x.com/steam_wear?s=11"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="X"
                >
                    <FaXTwitter />
                </a>

            </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© STEAM 2026</span>
        <span>USESE MEDIA DESIGN.</span>
        <button onClick={() => go("home")}>BACK TO THE DROP ↗</button>
      </div>
    </footer>
  );
  const Home = () => (
    <>
      <Header />
      <main>
        <section className="hero street-hero">
          <img
            className="hero-img"
            src={photo("photo-1523398002811-999ca8dec234", 1800)}
            alt="STEAM — independent fashion"
          />
          <div className="hero-scrim" />
          <div className="hero-copy">
            <span className="eyebrow">STEAM — STREETWEAR EDIT</span>
            <h1>
              <>
                OWN YOUR LOOK.
                <br />
                DEFINE YOUR STYLE.
              </>
            </h1>
            <p>
              Fashion without boundaries. Discover the latest clothing and
              accessories from STEAM.
            </p>
            <div className="hero-buttons">
              <button
                className="button light"
                onClick={() => {
                  go("shop");
                  setCategory("All");
                }}
              >
                SHOP THE DROP <ArrowRight size={16} />
              </button>
              <button className="hero-secondary" onClick={() => go("about")}>
                EXPLORE COLLECTIONS <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
          <div className="hero-index">
            <span>01 / 04</span>
            <span>THE STREETWEAR EDIT</span>
          </div>
          <a className="hero-scroll" href="#collections">
            SCROLL TO DISCOVER <ArrowDown size={15} />
          </a>
        </section>
        <section className="intro section-pad" id="collections">
          <div>
            <span className="eyebrow">DRESSED WITH INTENTION</span>
            <h2>
              For every day
              <br />
              that <em>becomes a story.</em>
            </h2>
          </div>
          <div className="intro-copy">
            <p>
              Personal style should feel like you. We bring together pieces with
              a point of view, the quality to go further and the freedom to make
              them your own.
            </p>
            <button className="text-link" onClick={() => go("about")}>
              GET TO KNOW US <ArrowRight size={15} />
            </button>
          </div>
        </section>
        <section className="collection-cards section-pad">
          <button
            className="collection-card"
            onClick={() => {
              go("shop");
              setCategory("Women's Clothing");
            }}
          >
            <img
              src={photo("photo-1483985988355-763728e1935b")}
              alt="New season edit"
            />
            <span className="collection-overlay" />
            <span className="collection-text">
              <span>01 — THE NEW SEASON</span>
              <b>Considered layers.</b>
              <span>
                DISCOVER THE EDIT <ArrowUpRight size={14} />
              </span>
            </span>
          </button>
          <button
            className="collection-card"
            onClick={() => {
              go("shop");
              setCategory("Accessories");
            }}
          >
            <img
              src={photo("photo-1525507119028-ed4c629a60a3")}
              alt="Finishing touches"
            />
            <span className="collection-overlay" />
            <span className="collection-text">
              <span>02 — THE FINISHING TOUCH</span>
              <b>Little things, big feeling.</b>
              <span>
                SHOP ACCESSORIES <ArrowUpRight size={14} />
              </span>
            </span>
          </button>
        </section>
        <section className="home-categories section-pad">
          <div className="section-head">
            <div>
              <span className="eyebrow">PICK YOUR LANE</span>
              <h2>Shop by category</h2>
            </div>
            <button className="text-link" onClick={() => go("shop")}>
              VIEW EVERYTHING <ArrowRight size={15} />
            </button>
          </div>
          <div className="category-tiles">
            {["Men's Clothing", "Women's Clothing", "Shoes", "Accessories"].map(
              (c, i) => (
                <button
                  key={c}
                  onClick={() => {
                    setCategory(c);
                    go("shop");
                  }}
                >
                  <span>0{i + 1}</span>
                  <strong>{c}</strong>
                  <ArrowUpRight size={17} />
                </button>
              ),
            )}
          </div>
        </section>
        <Grid
          heading="New arrivals"
          sub="Fresh energy. Just landed."
          items={products.filter((p) => p.badge === "NEW")}
        />
        <Grid
          heading="Most wanted"
          sub="The pieces everyone has their eye on."
          items={products.filter((p) => p.popularity >= 84)}
        />
        <section className="promo-banner">
          <img
            src={photo("photo-1523398002811-999ca8dec234", 1400)}
            alt="Drop 01 streetwear campaign"
          />
          <div className="promo-copy">
            <span className="eyebrow">STEAM — DROP 01</span>
            <h2>
              New rules.
              <br />
              Same <em>you.</em>
            </h2>
            <button className="button light" onClick={() => go("shop")}>
              GET INTO THE DROP <ArrowRight size={15} />
            </button>
          </div>
        </section>
        <Grid
          heading="The finishing touches"
          sub="Small details. Strong point of view."
          items={products.filter(
            (p) =>
              p.cat === "Accessories" ||
              p.cat === "Jewellery" ||
              p.cat === "Watches",
          )}
        />
        <section className="story-band story-street">
          <img
            src={photo("photo-1529139574466-a303027c1d8b", 1600)}
            alt="STEAM in motion"
          />
          <div className="story-panel">
            <span className="eyebrow">A NOTE FROM STEAM</span>
            <h2>
              Wear what
              <br />
              <em>feels like you.</em>
            </h2>
            <p>
              Good style starts with a feeling. We believe in clothes that move
              with you, hold up over time and leave room for you to make them
              your own.
            </p>
            <button className="text-link" onClick={() => go("about")}>
              OUR POINT OF VIEW <ArrowRight size={15} />
            </button>
          </div>
        </section>
        <section className="quote section-pad">
          <span className="eyebrow">A SMALL PROMISE</span>
          <p>
            “The best things in your wardrobe are the things you reach for{" "}
            <em>again and again.</em>”
          </p>
          <span className="eyebrow">THE STEAM WAY</span>
        </section>
        <section className="editorial section-pad">
          <div className="editorial-copy">
            <span className="eyebrow">MADE FOR THE IN-BETWEEN</span>
            <h2>
              Wherever
              <br />
              you’re <em>going.</em>
            </h2>
            <p>
              A day with no plan. The long way home. That one table you always
              come back to. A few good pieces make room for all of it.
            </p>
            <button className="text-link" onClick={() => go("shop")}>
              FIND YOUR EVERYDAY <ArrowRight size={15} />
            </button>
          </div>
          <img
            src={photo("photo-1525507119028-ed4c629a60a3")}
            alt="A thoughtful daily wardrobe"
          />
        </section>
        <Newsletter />
      </main>
      <Footer />
    </>
  );
  const Shop = () => (
    <>
      <Header />
      <main className="shop-page">
        <div className="shop-hero">
          <span className="eyebrow">THE STEAM SELECTION</span>
          <h1>
            Good things
            <br />
            to <em>wear.</em>
          </h1>
          <p>Thoughtful pieces for the everyday and everything after.</p>
        </div>
        <div className="shop-toolbar">
          <span>{list.length} pieces to love</span>
          <label>
            <Search size={15} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find your thing"
              aria-label="Search products"
            />
            <button onClick={() => setQuery("")} aria-label="Clear search">
              <X size={14} />
            </button>
          </label>
        </div>
        <Grid heading={category === "All" ? "The full collection" : category} />
      </main>
      <Footer />
    </>
  );
  const Wishlist = () => {
    const saved = products.filter((p) => wishes.includes(p.id));
    return (
      <>
        <Header />
        <main className="shop-page">
          <div className="shop-hero">
            <span className="eyebrow">YOUR PERSONAL EDIT</span>
            <h1>
              Saved for
              <br />
              <em>later.</em>
            </h1>
            <p>Pieces you love, all in one place.</p>
          </div>
          <section className="shop-section section-pad">
            <div className="section-head">
              <div>
                <span className="eyebrow">THE SHORTLIST</span>
                <h2>
                  {saved.length} saved {saved.length === 1 ? "piece" : "pieces"}
                </h2>
              </div>
            </div>
            {saved.length ? (
              <div className="product-grid">
                {saved.map((p, i) => (
                  <ProductCard key={p.id} p={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Heart size={26} />
                <p>Your wishlist is waiting for its first good thing.</p>
                <button className="button dark" onClick={() => go("shop")}>
                  EXPLORE THE DROP <ArrowRight size={15} />
                </button>
              </div>
            )}
          </section>
        </main>
        <Footer />
      </>
    );
  };
  const About = () => (
    <>
      <Header />
      <main className="info-page">
        <span className="eyebrow">A LITTLE ABOUT US</span>
        <h1>
          Good style.
          <br />
          <em>Good feeling.</em>
        </h1>
        <p className="info-lead">
          STEAM is a clothing and accessories brand for people who like to make
          things their own.
        </p>
        <img
          src={photo("photo-1529139574466-a303027c1d8b", 1500)}
          alt="A STEAM state of mind"
        />
        <div className="info-columns">
          <div>
            <span className="eyebrow">OUR STORY</span>
            <h2>
              Made for the
              <br />
              way life <em>moves.</em>
            </h2>
          </div>
          <p>
            We started STEAM with a simple thought: getting dressed should feel
            good. Not complicated, not overthought. Just a wardrobe that meets
            you where you are and gives you the confidence to go wherever you’re
            headed.
            <br />
            <br />
            We bring together thoughtfully chosen clothing and accessories,
            looking for quality, versatility and a little character in every
            piece. Our collection is an open invitation to find your own way to
            wear it.
            <br />
            <br />
            We’re building a brand with room to grow, made for real life, and
            always, unmistakably, STEAM.
          </p>
        </div>
        <div className="info-values">
          <div>
            <span>01</span>
            <h3>Intention over noise.</h3>
            <p>
              We choose pieces for their feel, function and place in a
              well-loved wardrobe.
            </p>
          </div>
          <div>
            <span>02</span>
            <h3>Made to make your own.</h3>
            <p>
              Your style is yours. Our job is to give you the building blocks.
            </p>
          </div>
          <div>
            <span>03</span>
            <h3>Good things, longer.</h3>
            <p>We value thoughtful quality and pieces worth coming back to.</p>
          </div>
        </div>
        <button className="button dark" onClick={() => go("shop")}>
          FIND YOUR EVERYDAY <ArrowRight size={16} />
        </button>
      </main>
      <Footer />
    </>
  );
  const Contact = () => (
    <>
      <Header />
      <main className="contact-page">
        <span className="eyebrow">WE’RE ALL EARS</span>
        <h1>
          Say <em>hello.</em>
        </h1>
        <p>
          Questions about a piece, a delivery or just want to say hi? Drop us a
          line. We’ll get back to you soon.
        </p>
        <div className="contact-layout">
          <div>
            <span className="eyebrow">GET IN TOUCH</span>
            <div className="contact-methods">
                <a href="mailto:steam_wears@steam.ng">
                    <FaEnvelope />
                    <span>steam_wears@steam.ng</span>
                </a>

                <a href="tel:+2348062898905">
                    <FaPhone />
                    <span>+234 806 289 8905</span>
                </a>

                <a
                    href="https://wa.me/2348062898905"
                    target="_blank"
                    rel="noreferrer"
                >
                    <FaWhatsapp />
                    <span>WHATSAPP US</span>
                </a>

            </div>
            <span className="eyebrow">AROUND THE INTERNET</span>
            <div className="social-links">
                    <a
                        href="https://www.facebook.com/share/1EY1uNT2Em/?mibextid=wwXIfr"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Facebook"
                    >
                        <FaFacebookF />
                    </a>

                    <a
                        href="https://tiktok.com/@steam_wear"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="TikTok"
                    >
                        <FaTiktok />
                    </a>

                    <a
                        href="https://x.com/steam_wear?s=11"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="X"
                    >
                        <FaXTwitter />
                    </a>

            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setNotice("Thanks for reaching out. We’ll be in touch.");
              setTimeout(() => setNotice(""), 3000);
              (e.target as HTMLFormElement).reset();
            }}
          >
            <label>
              Your name
              <input required placeholder="What should we call you?" />
            </label>
            <label>
              Email address
              <input type="email" required placeholder="you@email.com" />
            </label>
            <label>
              Your note
              <textarea
                rows={5}
                required
                placeholder="Tell us what’s on your mind…"
              />
            </label>
            <button className="button dark">
              SEND YOUR NOTE <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
  const Overlay = () =>
    modal ? (
      <div className="overlay" onClick={() => setModal(null)}>
        <section
          className={`drawer ${modal === "search" ? "search-drawer" : ""}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="drawer-head">
            <div>
              <span className="eyebrow">
                {modal === "cart"
                  ? "YOUR STEAM BAG"
                  : modal === "search"
                    ? "FIND YOUR THING"
                    : "A LITTLE MORE"}
              </span>
              <h2>
                {modal === "cart"
                  ? `Your bag (${count})`
                  : modal === "search"
                    ? "Search STEAM"
                    : "Checkout preview"}
              </h2>
            </div>
            <button className="close" onClick={() => setModal(null)}>
              <X />
            </button>
          </div>
          {modal === "cart" ? (
            <>
              <div className="cart-items">
                {cart.length ? (
                  cart.map((c) => {
                    const p = getProductById(c.id)!;
                    return (
                      <article
                        key={`${c.id}-${c.size}-${c.color}`}
                        className="cart-item"
                      >
                        <img src={p.image} alt={p.name} />
                        <div>
                          <strong>{p.name}</strong>
                          <span>
                            SIZE: {c.size} · {c.color}
                          </span>
                          <div className="quantity">
                            <button
                              onClick={() =>
                                changeQty(c.id, c.size, -1, c.color)
                              }
                            >
                              <Minus size={13} />
                            </button>
                            {c.qty}
                            <button
                              onClick={() =>
                                changeQty(c.id, c.size, 1, c.color)
                              }
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>
                        <strong>{money(p.price * c.qty)}</strong>
                        <button
                          className="remove"
                          onClick={() =>
                            setCart((prev) =>
                              prev.filter(
                                (x) =>
                                  !(
                                    x.id === c.id &&
                                    x.size === c.size &&
                                    x.color === c.color
                                  ),
                              ),
                            )
                          }
                          aria-label="Remove item"
                        >
                          <X size={16} />
                        </button>
                      </article>
                    );
                  })
                ) : (
                  <div className="empty-cart">
                    <ShoppingBag size={28} />
                    <p>Nothing in your bag just yet.</p>
                    <button
                      className="text-link"
                      onClick={() => {
                        setModal(null);
                        go("shop");
                      }}
                    >
                      FIND YOUR EVERYDAY <ArrowRight size={15} />
                    </button>
                  </div>
                )}
              </div>
              {cart.length > 0 && (
                <div className="cart-bottom">
                  <div>
                    <span>SUBTOTAL</span>
                    <strong>{money(subtotal)}</strong>
                  </div>
                  <p>
                    Delivery calculated at checkout. Complimentary over
                    ₦100,000.
                  </p>
                  <button
                    className="text-link cart-continue"
                    onClick={() => {
                      setModal(null);
                      go("shop");
                    }}
                  >
                    CONTINUE SHOPPING <ArrowRight size={14} />
                  </button>
                  <button
                    className="button dark full"
                    onClick={() => setModal("checkout")}
                  >
                    CONTINUE TO CHECKOUT <ArrowRight size={16} />
                  </button>
                  <small>
                    Demonstration checkout · no payment is collected
                  </small>
                </div>
              )}
            </>
          ) : modal === "search" ? (
            <>
              <div className="search-input">
                <Search />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Try ‘everyday’ or ‘bag’"
                />
                <button onClick={() => setQuery("")}>
                  <X size={16} />
                </button>
              </div>
              <p className="eyebrow search-caption">
                {query
                  ? `${list.length} PIECES FOUND`
                  : "A FEW GOOD PLACES TO START"}
              </p>
              <div className="search-results">
                {(query ? list : products.slice(0, 4)).slice(0, 8).map((p) => (
                  <button
                    key={p.id}
                    className="search-result"
                    onClick={() => {
                      setModal(null);
                      openProduct(p);
                    }}
                  >
                    <img src={p.image} alt="" />
                    <span>
                      {p.name}
                      <small>{p.cat}</small>
                    </span>
                    <strong>{money(p.price)}</strong>
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="checkout-content">
              <div className="demo-note">
                <Sparkles size={17} /> This is a demonstration checkout. No
                payment will be collected.
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotice(
                    "Your demo order is ready for review — no payment has been taken.",
                  );
                  setCart([]);
                  setModal(null);
                  setTimeout(() => setNotice(""), 4000);
                }}
              >
                <span className="eyebrow">YOUR DETAILS</span>
                <div className="form-two">
                  <label>
                    First name
                    <input required placeholder="First name" />
                  </label>
                  <label>
                    Last name
                    <input required placeholder="Last name" />
                  </label>
                </div>
                <label>
                  Email address
                  <input required type="email" placeholder="you@email.com" />
                </label>
                <label>
                  Delivery address
                  <input required placeholder="Street address" />
                </label>
                <div className="form-two">
                  <label>
                    City
                    <input required placeholder="City" />
                  </label>
                  <label>
                    State
                    <input required placeholder="State" />
                  </label>
                </div>
                <label>
                  Phone number
                  <input required type="tel" placeholder="+234" />
                </label>
                <span className="eyebrow summary-label">ORDER SUMMARY</span>
                {cart.map((c) => {
                  const p = getProductById(c.id)!;
                  return (
                    <div key={c.id + c.size + c.color} className="summary-line">
                      <span>
                        {p.name} × {c.qty} · {c.size} · {c.color}
                      </span>
                      <strong>{money(p.price * c.qty)}</strong>
                    </div>
                  );
                })}
                <div className="summary-line">
                  <span>Delivery (estimate)</span>
                  <strong>{money(subtotal >= 100000 ? 0 : 3500)}</strong>
                </div>
                <div className="summary-line summary-total">
                  <strong>TOTAL</strong>
                  <strong>
                    {money(subtotal + (subtotal >= 100000 ? 0 : 3500))}
                  </strong>
                </div>
                <button className="button dark full">
                  PLACE DEMO ORDER <ArrowRight size={16} />
                </button>
                <small>
                  No payment processing. This prototype simulates an order only.
                </small>
              </form>
            </div>
          )}
        </section>
      </div>
    ) : null;
  return (
    <div className="app street">
      {route === "shop" ? (
        <Shop />
      ) : route === "wishlist" ? (
        <Wishlist />
      ) : route === "about" ? (
        <About />
      ) : route === "contact" ? (
        <Contact />
      ) : (
        <Home />
      )}
      <Overlay />
      <ProductModal />
      {notice && (
        <div className="toast">
          <Check size={16} />
          {notice}
        </div>
      )}
    </div>
  );
}
export default App;
