# Research notes

## Scope and method

The 2026-12-09 and 2026-12-13 reviews examined public provider material, including local-language help, signup controls and provider-maintained frontend code. Check data/providers for positive findings and the exact claim/source mappings. mail.com and Fastmail contribute most exact domains through their published lists of address choices. Domain count therefore cannot measure population or geographic coverage. Neither geographic names nor routing regions establish the location of subscribers.

The disposable-email-domains project collects temporary-domain observations. This project independently reviews address issuance and service behavior and supplies an offline positive registry. No records were imported from that project. [Project documentation](https://github.com/disposable-email-domains/disposable-email-domains)

## Open investigations

Rows are leads outside the build. The recorded outcome describes the reviewed page, not a judgment about the service. Check another primary source or ask for a local-language reference before promoting a candidate.

### Global mailboxes

| Service            | Evidence still needed                                                              | Page examined                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| AOL                | Access denied                                                                      | [Source](https://www.aol.com/products/mail)                                                                                                    |
| Zoho               | Confirm which personal address domains are available at signup.                    | [Source](https://www.zoho.com/mail/help/imap-access.html)                                                                                      |
| Yandex             | Verify individual domain aliases beyond yandex.com.                                | [Source](https://yandex.com/support/yandex-360/customers/mail/en/reg)                                                                          |
| Hotmail, Live, MSN | Article verifies new Outlook.com addresses. Other suffixes need separate evidence. | [Source](https://support.microsoft.com/en-us/account-billing/add-or-remove-an-email-alias-in-outlook-com-459b1989-356d-40fa-a689-8f285b13f1f2) |

### Independent and privacy services

| Service             | Evidence still needed                                                                | Page examined                                               |
| ------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| Posteo              | Access denied                                                                        | [Source](https://posteo.de/en)                              |
| StartMail           | Find an address issuance guide.                                                      | [Source](https://www.startmail.com/)                        |
| Runbox              | Help path missing                                                                    | [Source](https://help.runbox.com/alternative-domain-names/) |
| Mailfence           | Verify exact consumer address domain.                                                | [Source](https://mailfence.com/)                            |
| Hushmail            | Verify exact consumer address domain.                                                | [Source](https://www.hushmail.com/)                         |
| Riseup              | Mailbox documented. Verify user address suffix and signup conditions.                | [Source](https://riseup.net/en/email)                       |
| Autistici/Inventati | Page unavailable                                                                     | [Source](https://www.autistici.org/services/mail)           |
| Infomaniak          | Verify choices in the signup flow.                                                   | [Source](https://www.infomaniak.com/en/free-email)          |
| Proton Pass         | Alias feature documented. Verify shared domains and overlap with SimpleLogin.        | [Source](https://proton.me/pass/aliases)                    |
| Apple Hide My Email | Support page rate limited. Keep separate from the Sign in with Apple relay evidence. | [Source](https://support.apple.com/en-us/105078)            |

### Regional leads

Nate documents existing Netsgo accounts and linked Hanafos accounts. Its [recovery guide](https://helpdesk.nate.com/web/faq-detail?nodeId=NODE0000000004&subNodeId=NODE0000000008&faqId=KNOW0000000052) warns that recovery mail may fail for discontinued services including Hanafos, while its [dormancy guide](https://helpdesk.nate.com/web/faq-detail?nodeId=NODE0000000004&subNodeId=NODE0000000027&faqId=KNOW0000000098) describes receipt through Nate. Verify new address issuance for netsgo.com and hanafos.com separately from account access.

| Service            | Evidence still needed                                                  | Page examined                                                            |
| ------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Daum and Hanmail   | Verify which of the two address domains new users receive.             | [Source](https://cs.daum.net/faq/service/43/category/18759/detail/38672) |
| HiNet              | Verify each numbered address suffix beyond ms1.hinet.net individually. | [Source](https://lib.webmail.hinet.net/statement/login_info.htm)         |
| Yahoo Japan        | Verification challenge                                                 | [Source](https://mail.yahoo.co.jp/)                                      |
| GMX                | Verify branded address domains beyond gmx.com.                         | [Source](https://www.gmx.net/mail/)                                      |
| WEB.DE             | Distinguish FreeMail from custom-domain products.                      | [Source](https://web.de/email/)                                          |
| Orange and Wanadoo | Find a current guide covering legacy addresses.                        | [Source](https://mail.orange.fr/)                                        |
| La Poste           | Login landing page insufficient                                        | [Source](https://www.laposte.net/accueil)                                |
| Libero             | Page missing                                                           | [Source](https://www.libero.it/mail/)                                    |
| BOL, Brazil        | Portal alone insufficient                                              | [Source](https://www.bol.uol.com.br/)                                    |
| UOL, Brazil        | Verify under current signup terms.                                     | [Source](https://email.uol.com.br/)                                      |
| Walla, Israel      | Verify current mailbox operation.                                      | [Source](https://mail.walla.co.il/)                                      |
| Webmail.co.za      | Verify signup for new addresses beyond reuse of closed accounts.       | [Source](https://www.webmail.co.za/terms-of-service)                     |
| Telkom, Indonesia  | Portal unavailable                                                     | [Source](https://mail.telkom.net/)                                       |

## Input standards

RFC 5321 section 4.5.3.1 supplies the octet limits. RFC 5322 section 3.2.3 defines dot-atom text. SMTPUTF8 extends the local part to non-ASCII in RFC 6531 section 3.3. This implementation accepts the ASCII local subset and uses platform IDNA conversion for DNS labels. RFC 5890 describes A-label and U-label terminology. Protocol syntax, affiliation and actual delivery require different evidence. [RFC 5321](https://www.rfc-editor.org/rfc/rfc5321) · [RFC 5322](https://www.rfc-editor.org/rfc/rfc5322) · [RFC 6531](https://www.rfc-editor.org/rfc/rfc6531) · [RFC 5890](https://www.rfc-editor.org/rfc/rfc5890)
