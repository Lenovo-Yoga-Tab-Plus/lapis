# lapis

Site for the Lenovo Yoga Tab Plus (TB520FU) Linux port.

The pages are static HTML: the introduction (`index.html`), the install guide (`guide.html`), the hardware reference (`hardware.html`), the software & utilities reference (`software.html`), and the kShim boot menu guide (`kshim.html`). GitHub Actions builds the site, uploads the Pages artifact, and deploys it from the next job. The kernel is [linux-lapis](https://github.com/Lenovo-Yoga-Tab-Plus/linux-lapis). The package repository is [lapis-pkgs](https://github.com/Lenovo-Yoga-Tab-Plus/lapis-pkgs).

The install guide unlocks the bootloader with `unlock-bootloader.py`. Single boot writes the 256 MiB boot image to `lenovocust` and the Linux root image to `userdata`. It does not edit the partition table. Multiboot cuts a Linux root partition and `linuxboot` from userdata in one `sgdisk` edit (with an interactive 4096-byte sector calculator on the guide page). That shortens Android’s FBE/F2FS volume and corrupts it, so the guide tells you to back up, to keep partition 16’s type GUID, and to wipe userdata afterward. Android’s boot image stays on slot B. This repository does not contain `sn.img` or a TWRP image. Desktop archives are linked via GitHub Releases from the software page.
