// View model for atoms/resume-link: the link only exists once site.json has resumeUrl.
export default (props, { site }) => ({ ...props, href: site.resumeUrl });
