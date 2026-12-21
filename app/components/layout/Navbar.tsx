import {
  Box,
  CloseButton,
  Drawer,
  Flex,
  IconButton,
  Link,
  Portal,
  VisuallyHidden,
} from "@chakra-ui/react";
import { useState } from "react";
import { NavLink } from "react-router";

import { OrderButton } from "~/components/OrderButton";
import { site } from "~/config/site";

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

/** Nav link; React Router's NavLink sets aria-current="page" on the active one. */
function NavItem({
  to,
  label,
  onClick,
}: {
  to: string;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      asChild
      py="2"
      fontWeight="medium"
      textUnderlineOffset="6px"
      _currentPage={{ fontWeight: "bold", textDecoration: "underline" }}
    >
      <NavLink to={to} end={to === "/"} onClick={onClick}>
        {label}
      </NavLink>
    </Link>
  );
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <Box as="header" borderBottomWidth="1px">
      <Flex
        as="nav"
        aria-label="Main"
        align="center"
        justify="space-between"
        gap="4"
        px={{ base: "2", md: "6" }}
        py="2"
        minH="14"
      >
        {/* Desktop: links shown inline */}
        <Flex as="ul" listStyleType="none" gap="6" hideBelow="md">
          {site.nav.map((item) => (
            <li key={item.to}>
              <NavItem to={item.to} label={item.label} />
            </li>
          ))}
        </Flex>

        {/* Mobile: links live in a menu opened by the hamburger button */}
        <Drawer.Root
          placement="top"
          open={menuOpen}
          onOpenChange={(details) => setMenuOpen(details.open)}
        >
          <Drawer.Trigger asChild>
            <IconButton
              aria-label="Menu"
              variant="ghost"
              size="lg"
              hideFrom="md"
            >
              <MenuIcon />
            </IconButton>
          </Drawer.Trigger>
          <Portal>
            <Drawer.Backdrop />
            <Drawer.Positioner>
              <Drawer.Content>
                <Drawer.Header
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                  px="2"
                  py="2"
                >
                  <VisuallyHidden asChild>
                    <Drawer.Title>Menu</Drawer.Title>
                  </VisuallyHidden>
                  <Drawer.CloseTrigger asChild position="static">
                    <CloseButton size="lg" />
                  </Drawer.CloseTrigger>
                  <OrderButton size="sm" />
                </Drawer.Header>
                <Drawer.Body px="4" pb="6">
                  <Flex as="nav" aria-label="Main" direction="column">
                    <Flex as="ul" listStyleType="none" direction="column">
                      {site.nav.map((item) => (
                        <Box as="li" key={item.to} borderBottomWidth="1px">
                          <NavItem
                            to={item.to}
                            label={item.label}
                            onClick={closeMenu}
                          />
                        </Box>
                      ))}
                    </Flex>
                  </Flex>
                </Drawer.Body>
              </Drawer.Content>
            </Drawer.Positioner>
          </Portal>
        </Drawer.Root>

        <OrderButton size="sm" />
      </Flex>
    </Box>
  );
}
