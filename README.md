# lapis

Site for the Lenovo Yoga Tab Plus (TB520FU) Linux port.

The pages are static HTML: the introduction, the install guide, the hardware reference, and the software page. GitHub Actions builds the site, uploads the Pages artifact, and deploys it from the next job. The kernel is [linux-lapis](https://github.com/Lenovo-Yoga-Tab-Plus/linux-lapis). The pacman repository is [lapis-pkgs](https://github.com/Lenovo-Yoga-Tab-Plus/lapis-pkgs).

The install guide unlocks the bootloader with `unlock-bootloader.py`. Single boot writes the 256 MiB boot image to `lenovocust` and the Linux root image to `userdata`. It does not edit the partition table. Multiboot cuts a Linux root partition and `linuxboot` from userdata in one `sgdisk` edit. That shortens Android’s FBE/F2FS volume and corrupts it, so the guide tells you to back up, to keep partition 16’s type GUID, and to wipe userdata afterward. Android’s boot image stays on slot B. This repository does not contain `sn.img` or a TWRP image. Desktop archives are listed from the software page; CircleCI artifact URLs expire, and the pages point at GitHub Releases instead.
