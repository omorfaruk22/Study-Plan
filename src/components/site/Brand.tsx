import Link from "next/link";
import { BookOpen } from "lucide-react";

type BrandProps = {
  publicMode?: boolean;
};

export default function Brand({ publicMode = false }: BrandProps) {
  const classes = publicMode
    ? { root: "journal-brand", mark: "journal-brand-mark", copy: "journal-brand-copy", title: "journal-brand-title", tagline: "journal-brand-tagline" }
    : { root: "journal-login-brand", mark: "journal-login-mark", copy: "journal-login-copy", title: "journal-login-title", tagline: "journal-login-tagline" };

  return (
    <Link href="/" className={classes.root}>
      <span className={classes.mark}><BookOpen size={publicMode ? 23 : 21} /></span>
      <span className={classes.copy}>
        <b className={classes.title}>Study<em>Plan</em></b>
        <small className={classes.tagline}>PERSONAL STUDY DESK</small>
      </span>
    </Link>
  );
}
