"""
CyberSleuth AI - Phase 1 Dataset Generator & Preprocessor
Creates comprehensive, balanced benchmark datasets for:
1. Phishing Email Detection (text NLP corpus)
2. Malicious URL Detection (lexical & structural vectors)
3. Static File Risk Forensics (binary & header feature vectors)
"""

import os
import pandas as pd
import numpy as np

DATA_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "data"))
os.makedirs(DATA_DIR, exist_ok=True)

def create_email_dataset() -> str:
    """Creates a balanced 120-sample benchmark dataset of legitimate and phishing emails."""
    legit_emails = [
        "Hi team, please find attached the weekly sprint report and notes from our sync.",
        "Reminder: The quarterly all-hands meeting is scheduled for tomorrow at 2 PM in Conference Room A.",
        "Can you please review the pull request for the authentication module when you have a moment?",
        "Thank you for your order! Your package has shipped and tracking information is available on your dashboard.",
        "Here is the updated syllabus for the upcoming semester. Please read chapters 1 to 3 before Monday.",
        "Let me know if you would like to grab lunch or schedule a call to discuss the research proposal.",
        "Your GitHub subscription invoice for October has been processed successfully. Thank you for using our service.",
        "Good morning, could you send me the latest presentation slides for the client demonstration?",
        "Our team successfully deployed version 1.4 to production. All unit tests and monitoring checks passed.",
        "Please find the meeting minutes from yesterday's engineering discussion attached for your records.",
        "Hi Sarah, hope you are having a great week! Did you get a chance to look at the budget spreadsheet?",
        "Your reservation at The Grand Hotel has been confirmed for November 25th to 28th.",
        "Weekly digest: Top cybersecurity articles and research papers published this week.",
        "The office will be closed on Friday for the public holiday. Please plan your deliverables accordingly.",
        "Here are the updated API specifications for the user registration endpoint we discussed.",
        "Your library books are due back next Tuesday. Please renew online if you need more time.",
        "Invitation to connect: Alex Johnson has invited you to connect on LinkedIn.",
        "Don't forget to submit your timesheet before 5:00 PM today for payroll processing.",
        "Attached is the draft contract for the vendor agreement. Please review sections 4 and 8.",
        "Happy birthday from all of us at Acme Corp! Wishing you a wonderful year ahead.",
        "Could you update the JIRA ticket CS-402 with the latest stack trace from the staging server?",
        "Please see the attached PDF for your dental insurance explanation of benefits.",
        "Thanks for catching that typo in the release documentation, I will update the markdown file now.",
        "The server maintenance window is scheduled for Saturday between 02:00 UTC and 04:00 UTC.",
        "Your order #4892 from TechWarehouse has been delivered to your front door.",
        "Here is the zoom link for our quarterly review meeting scheduled for 3:30 PM.",
        "Please confirm your attendance for the upcoming cybersecurity symposium on campus.",
        "I reviewed your code changes and left a few minor comments on GitHub. Looks solid overall!",
        "The annual company picnic is happening next Saturday at Greenfield Park. Bring your families!",
        "Thank you for reaching out to customer support. Your ticket #9941 is now marked as resolved.",
        "Can we reschedule our one-on-one meeting to Thursday afternoon due to a client conflict?",
        "Here are the meeting notes and action items from today's architecture planning session.",
        "Your monthly internet service bill is ready for viewing online. Auto-pay will process on the 15th.",
        "Please review the attached release notes for Version 2.1 before the deployment tomorrow morning.",
        "Welcome to the team! Attached is the onboarding guide and schedule for your first week.",
        "Here is the receipt for your recent purchase at the University Bookstore.",
        "Reminder: Health and wellness reimbursement requests must be submitted by the end of this month.",
        "The fire alarm system will undergo routine testing tomorrow at 11:00 AM. No evacuation needed.",
        "Could you forward me the contact info for the vendor we spoke with during the conference?",
        "Your flight confirmation for Flight AA-842 to Chicago O'Hare is attached.",
        "Let us know your t-shirt size so we can order team merchandise for the hackathon.",
        "Please find the finalized slide deck attached for tomorrow's executive committee presentation.",
        "The IT helpdesk has completed your software license renewal for PyCharm Professional.",
        "Great work on resolving the production outage yesterday! The root cause analysis document is ready.",
        "Your Spotify Family subscription has been renewed for the upcoming billing cycle.",
        "Please review the updated remote work policy document shared in Google Drive.",
        "The university campus cafeteria will have extended holiday hours starting next week.",
        "Here is the invite for the machine learning reading group discussion on transformer models.",
        "Your requested tax document 1099-MISC is now available to download from the portal.",
        "Don't forget to sign the birthday e-card for Marcus before he leaves for vacation tomorrow.",
        "Attached are the test results from the load testing suite run on the database cluster.",
        "Your application for the summer cybersecurity research internship has been received.",
        "Please remember to lock your workstation screen whenever you leave your desk.",
        "Here is the syllabus and schedule for the upcoming Cloud Forensics workshop.",
        "Thank you for attending the virtual open house. The recording is available on our channel.",
        "Your appointment with Dr. Henderson is confirmed for Tuesday at 9:15 AM.",
        "Attached is the expense report for the Seattle cybersecurity summit last month.",
        "Could you please check if the VPN credentials for the testing subnet are still active?",
        "We are organizing a board games evening this Friday after work. Let us know if you can join!",
        "Thank you for submitting your feedback on the company benefits survey."
    ]

    phish_emails = [
        "URGENT: Your bank account has been suspended due to suspicious activity. Verify your identity immediately.",
        "Dear Customer, we detected unauthorized login attempts. Click here to confirm your password within 24 hours.",
        "SECURITY ALERT: Your Microsoft 365 password expires today! Click below to keep your current password.",
        "Immediate action required: Wire transfer invoice #9823 is overdue. Pay immediately to avoid legal consequences.",
        "You have won the European International Lottery prize of $1,500,000! Send your banking details to claim.",
        "Your PayPal account has been limited. Please click the link to verify your credit card details and identity.",
        "Netflix Account On Hold: We could not process your latest payment. Update payment method now to restore access.",
        "Internal IT Notice: All employees must verify their webmail credentials immediately following system upgrade.",
        "Dear user, failure to verify your tax refund information within 12 hours will forfeit your eligibility.",
        "Your Amazon account is temporarily locked. Please log in through this link to verify unauthorized purchases.",
        "CEO Request: I need you to purchase 5 Apple gift cards immediately for a client meeting. Reply with codes.",
        "Account Deletion Warning: Your email storage is 99% full. Click here to upgrade storage and prevent deletion.",
        "Urgent notice from Chase Fraud Department: An unauthorized transaction of $842 was attempted. Cancel here.",
        "Claim your inheritance! A deceased relative left $5.2M in an unclaimed estate. Provide passport and bank info.",
        "Urgent: DHL delivery could not be completed. Click here to pay $2.99 customs fee and reschedule delivery.",
        "You have received an encrypted confidential document from your HR department. Click to login and view.",
        "Warning: Unusual sign-in activity detected on your Google Account from Moscow, Russia. Secure your account now.",
        "Action Needed: Your Apple ID has been disabled. Follow the link to authenticate your device and restore access.",
        "Final Notice: Your vehicle warranty has expired. Click here to renew immediately before policy cancellation.",
        "Critical security vulnerability detected on your workstation. Download and run the attached patch immediately.",
        "URGENT WIRE TRANSFER: I am in an executive meeting and need $45,000 transferred to this account before 3 PM.",
        "Your Wells Fargo debit card has been deactivated for security. Reactivate immediately at this link.",
        "Dear employee, our HR payroll department requires you to re-enter your direct deposit credentials here.",
        "You have 1 pending voice message from a blocked caller. Click here to listen to the audio recording.",
        "IRS Notice: Outstanding tax balance detected. Immediate payment required via Bitcoin or arrest warrant issued.",
        "Dropbox Notice: A shared confidential file has been waiting for 48 hours. Login to authenticate access.",
        "Urgent: Your social security number has been linked to suspicious activity. Contact fraud agent now.",
        "Bank of America Security Dept: Unauthorized wire detected. Click here to reverse the $1,250 transaction.",
        "Your Outlook email password will expire in 2 hours. Click here to retain your existing credentials.",
        "COVID-19 Relief Grant: You are eligible to receive $4,500 in government grant assistance. Apply here.",
        "Dear Valued Customer, click here immediately to update your billing address or face service cancellation.",
        "Your package with tracking #USPS-98214 is held at distribution facility. Pay $1.95 redelivery fee now.",
        "Urgent: Unrecognized login detected from Windows XP device in Beijing. Reset your password immediately.",
        "You have inherited funds from Barrister Williams in London. Send your bank name and account number.",
        "DocuSign Alert: Please sign the urgent legal settlement document by reviewing the link attached.",
        "Your Facebook business page is scheduled for deletion due to trademark violation. Appeal here immediately.",
        "Crypto Wallet Alert: Unauthorized withdrawal of 0.45 BTC initiated. Click here to abort transaction.",
        "Geek Squad Auto-Renewal: Your account has been charged $399.99. Call this number to dispute the charge.",
        "MetaMask Security: Your seed phrase must be synchronized with our new blockchain node immediately.",
        "LinkedIn Notice: 14 people searched for your profile. Login through this mirror to view their identities.",
        "Important notification from IT Support: Re-authenticate your Single Sign-On (SSO) credentials here.",
        "Unpaid invoice notice from Adobe: Your Creative Cloud subscription will be terminated in 6 hours.",
        "Citibank Alert: Debit card compromised at gas station. Click here to verify your 4-digit PIN code.",
        "Urgent message from University President: Are you available on campus right now? Need a quick favor.",
        "Your Instagram account was flagged for copyright infringement. Submit verification within 24 hours.",
        "Immediate Action: Fraudulent transaction of $799.00 at Walmart Online. Cancel transaction here.",
        "DHL Express: Your delivery address is incomplete. Update your street name and card details here.",
        "Your Zoom meeting account will be deleted permanently unless you confirm your email address.",
        "Tax Refund Confirmation: Your refund of $1,842.50 is ready. Verify routing number to receive deposit.",
        "Security update for all Windows 11 systems: Download and execute the attached security hotfix .bat.",
        "Urgent: Unauthorized credit inquiry from Experian on your credit report. Check details immediately.",
        "Dear Member, click here to claim your $100 Amazon gift card voucher before promotional expiration.",
        "AT&T Billing Alert: Your monthly bill payment failed. Update credit card now to avoid line disconnection.",
        "Your Steam account has been trade-locked due to reported fraud. Contact community moderator here.",
        "Urgent notification: An unauthorized device was added to your Apple iCloud family sharing group.",
        "Warning: Ransomware detected on your workstation. Transfer 0.1 BTC to unlock your encrypted files.",
        "Payroll Alert: Direct deposit bounced due to incorrect routing details. Re-enter bank details now.",
        "Your FedEx shipment #FX-2918 requires customs duty clearance. Pay $3.50 online now.",
        "HR Notice: Mandatory sexual harassment compliance survey. Enter your employee email password to start.",
        "Final warning: Your account will be permanently deactivated within 1 hour unless verified."
    ]

    emails = [(text, 0) for text in legit_emails] + [(text, 1) for text in phish_emails]
    df = pd.DataFrame(emails, columns=["text", "label"])
    out_path = os.path.join(DATA_DIR, "email_dataset.csv")
    df.to_csv(out_path, index=False)
    return out_path

def create_url_dataset() -> str:
    """Creates a balanced 120-sample benchmark dataset of legitimate and malicious URLs."""
    benign_urls = [
        "https://www.google.com", "https://github.com/torvalds/linux", "https://en.wikipedia.org/wiki/Computer_security",
        "https://www.amazon.com/dp/B08N5WRWNW", "https://stackoverflow.com/questions/11227809",
        "https://www.microsoft.com/en-us/windows", "https://docs.python.org/3/library/index.html",
        "https://www.netflix.com/browse", "https://fastapi.tiangolo.com/tutorial/first-steps/",
        "https://scikit-learn.org/stable/modules/ensemble.html", "https://www.apple.com/macbook-pro/",
        "https://news.ycombinator.com/item?id=254123", "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "https://www.bbc.com/news/technology", "https://www.reddit.com/r/netsec/", "https://pypi.org/project/fastapi/",
        "https://www.stanford.edu/academics/", "https://www.kaggle.com/datasets", "https://tailwindcss.com/docs/installation",
        "https://vitejs.dev/guide/", "https://www.nytimes.com/section/technology", "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        "https://gitlab.com/explore", "https://www.mit.edu/research/", "https://hub.docker.com/_/python",
        "https://azure.microsoft.com/en-us/", "https://aws.amazon.com/free/", "https://cloud.google.com/docs",
        "https://www.cloudflare.com/learning/security/", "https://archive.org/web/", "https://www.bloomberg.com/markets",
        "https://www.nature.com/nature/", "https://arxiv.org/abs/2301.00001", "https://www.reuters.com/technology/",
        "https://www.theverge.com/tech", "https://www.wired.com/category/security/", "https://csrc.nist.gov/publications",
        "https://owasp.org/www-project-top-ten/", "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        "https://lucide.dev/icons/", "https://react.dev/learn", "https://numpy.org/doc/stable/", "https://pandas.pydata.org/docs/",
        "https://www.postgresql.org/docs/current/", "https://www.sqlite.org/docs.html", "https://developer.android.com/guide",
        "https://kernel.org/", "https://www.gnu.org/software/software.html", "https://curl.se/docs/manpage.html",
        "https://httpie.io/docs", "https://www.wireshark.org/download.html", "https://nmap.org/book/man.html",
        "https://metasploit.help.rapid7.com/", "https://www.virustotal.com/gui/home/upload", "https://shodan.io/",
        "https://crt.sh/", "https://urlscan.io/", "https://benthamsgaze.org/", "https://krebsonsecurity.com/", "https://troyhunt.com/"
    ]

    malicious_urls = [
        "http://192.168.1.100/secure-login/update.php", "http://185.220.101.5/bank-verification/index.html",
        "https://paypal-update-account.billing-service.xyz/verify", "http://microsoft-login-support.security-alert.top/auth",
        "https://appleid-apple-support-verify.account-locked.buzz/signin", "http://chase-bank-online-security.login-credentials.cf/webscr",
        "http://login.netflix.com.verify-billing-info.xyz/account", "http://google-drive-shared-file-download.tk/doc892.exe",
        "http://45.33.32.156/payload/dropper.bat", "https://secure-banking-alert.xyz/confirm-pin.php",
        "http://wellsfargo-identity-confirmation.work/signin", "https://amazon-order-cancellation-refund.click/claim",
        "http://irs-tax-refund-approval-direct.ml/portal", "http://103.251.167.20/free-crypto-giveaway/wallet",
        "https://facebook-account-security-violation.gq/appeal", "http://dhl-express-parcel-tracking-fee.top/delivery",
        "http://security-update-windows11-hotfix.cc/patch.scr", "https://binance-wallet-synchronization-key.buzz/connect",
        "http://office365-urgent-password-reset.country/auth", "http://citibank-customer-re-authentication.kim/login",
        "http://91.108.4.120/malware/agent.exe", "http://212.102.34.8/ransomware/locker.ps1",
        "https://bankofamerica-card-security.suspicious-domain.xyz/login", "http://paypal-verification-center.account-hold.top/webscr",
        "http://steamcommunity-tradeoffer-confirm.free-skin.buzz/trade", "https://coinbase-twofactor-reset.auth-verify.click/session",
        "http://apple-icloud-findmy-disabled.device-lost.tk/map", "http://microsoft-onedrive-document-viewer.cloud-sync.ml/doc.vbs",
        "http://fedex-package-reschedule-fee.tracking-portal.work/pay", "https://att-wireless-billing-dispute.account-alert.xyz/portal",
        "http://194.26.29.112/botnet/cnc/register.php", "http://46.161.27.18/phish/instagram-verify.html",
        "https://adobe-acrobat-shared-pdf.download-doc.buzz/viewer", "http://usps-address-confirmation-redeliver.top/tracking",
        "http://kraken-exchange-kyc-verify.wallet-connect.xyz/auth", "http://ebay-buyer-protection-dispute.order-track.cf/claim",
        "http://walmart-shopper-reward-winner.gift-voucher.work/redeem", "https://metamask-seedphrase-restore.vault-decrypt.top/wallet",
        "http://198.54.117.200/credential-stealer/post.php", "http://yahoo-mail-storage-upgrade.quota-full.ml/login",
        "http://american-express-fraud-unit.secure-card.buzz/card", "http://irs-stimulus-payment-deposit.direct-pay.gq/ssn",
        "http://discord-nitro-gift-free.steam-community.xyz/claim", "http://target-security-incident-alert.customer-care.top/auth",
        "http://pnc-bank-mobile-alert.account-locked.work/signin", "http://185.193.124.99/scripts/keylogger.js",
        "https://twitter-blue-verification-free.badge-claim.xyz/auth", "http://hulu-subscription-cancel.payment-reactivate.buzz/login",
        "http://dropbox-shared-invoice-view.pdf-download.tk/login.php", "http://capitalone-fraud-alert-sms.card-secure.ml/verify",
        "http://78.47.139.102/rat/payload.dll", "http://linkedin-recruiter-direct-message.talent-hire.xyz/resume",
        "https://ups-parcel-customs-duty.shipment-held.top/pay", "http://zoom-meeting-rejoin-invitation.web-conference.work/auth",
        "http://roblox-free-robux-generator.gift-rewards.buzz/start", "http://charles-schwab-trade-alert.investment-secure.click/login",
        "http://89.248.165.10/exploits/scan.php", "https://bestbuy-geek-squad-refund.invoice-cancel.xyz/support",
        "http://t-mobile-bill-credit-claim.refund-portal.top/redeem", "http://slack-workspace-invitation-accept.enterprise-sso.work/login"
    ]

    urls = [(u, 0) for u in benign_urls] + [(u, 1) for u in malicious_urls]
    df = pd.DataFrame(urls, columns=["url", "label"])
    out_path = os.path.join(DATA_DIR, "url_dataset.csv")
    df.to_csv(out_path, index=False)
    return out_path

def create_file_features_dataset() -> str:
    """Creates a 100-sample balanced dataset of static file forensic features."""
    np.random.seed(42)
    n_samples = 50

    # Benign file characteristics
    benign_data = {
        "file_size_bytes": np.random.randint(5000, 15000000, n_samples),
        "shannon_entropy": np.round(np.random.uniform(3.5, 6.2, n_samples), 3),
        "is_executable": np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
        "has_dangerous_ext": np.zeros(n_samples, dtype=int),
        "is_spoofed_ext": np.zeros(n_samples, dtype=int),
        "pe_section_count": np.random.randint(3, 7, n_samples),
        "suspicious_import_count": np.random.randint(0, 2, n_samples),
        "label": np.zeros(n_samples, dtype=int)
    }

    # Malicious / Trojan file characteristics
    malware_data = {
        "file_size_bytes": np.random.randint(10000, 5000000, n_samples),
        "shannon_entropy": np.round(np.random.uniform(6.8, 7.95, n_samples), 3), # High entropy from packing/encryption
        "is_executable": np.ones(n_samples, dtype=int),
        "has_dangerous_ext": np.random.choice([0, 1], n_samples, p=[0.2, 0.8]),
        "is_spoofed_ext": np.random.choice([0, 1], n_samples, p=[0.5, 0.5]),
        "pe_section_count": np.random.randint(6, 14, n_samples),
        "suspicious_import_count": np.random.randint(3, 12, n_samples),
        "label": np.ones(n_samples, dtype=int)
    }

    df_benign = pd.DataFrame(benign_data)
    df_malware = pd.DataFrame(malware_data)
    df = pd.concat([df_benign, df_malware], ignore_index=True).sample(frac=1, random_state=42).reset_index(drop=True)
    
    out_path = os.path.join(DATA_DIR, "file_features_dataset.csv")
    df.to_csv(out_path, index=False)
    return out_path

if __name__ == "__main__":
    p1 = create_email_dataset()
    p2 = create_url_dataset()
    p3 = create_file_features_dataset()
    print("=== Phase 1 Benchmark Datasets Generated ===")
    print(f"1. Phishing Email Dataset:  {p1} ({len(pd.read_csv(p1))} samples)")
    print(f"2. Malicious URL Dataset:    {p2} ({len(pd.read_csv(p2))} samples)")
    print(f"3. File Forensics Dataset:  {p3} ({len(pd.read_csv(p3))} samples)")
