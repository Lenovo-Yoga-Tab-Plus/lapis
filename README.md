# lapis

Site for the Lenovo Yoga Tab Plus (TB520FU) Linux port.

The pages are static HTML: the introduction, the install guide, the hardware reference, and the software page. GitHub Actions builds the site, uploads the Pages artifact, and deploys it from the next job. The kernel is [linux-lapis](https://github.com/Lenovo-Yoga-Tab-Plus/linux-lapis). The pacman repository is [lapis-pkgs](https://github.com/Lenovo-Yoga-Tab-Plus/lapis-pkgs).

The install guide unlocks the bootloader with `unlock-bootloader.py`. Single boot writes the 256 MiB boot image to `lenovocust` and the Linux root image to `userdata`. It does not edit the partition table. Multiboot carves a Linux partition from userdata, and the name of that partition is the one the installer chooses. The 1 GiB boot image lands on `linuxboot`. Android’s boot image stays on slot B. This repository does not contain `sn.img` or a TWRP image. The desktop archives are linked from the software page.
