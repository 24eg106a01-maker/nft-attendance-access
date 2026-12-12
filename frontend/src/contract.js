import { ethers } from "ethers";

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "";

export const ABI = [
  "function owner() view returns (address)",
  "function registeredStudents(address) view returns (bool)",
  "function instructors(address) view returns (bool)",
  "function registerStudent(address student)",
  "function setInstructor(address instructor, bool enabled)",
  "function issueLabPass(address student, uint256 durationDays, string uri) returns (uint256)",
  "function markAttendance(address student, string course, string session, string uri) returns (uint256)",
  "function hasValidLabAccess(address student) view returns (bool)",
  "function activeLabPass(address student) view returns (uint256)",
  "function labPassExpiry(uint256 tokenId) view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function tokenURI(uint256 tokenId) view returns (string)"
];

export async function getContract(signerOrProvider) {
  if (!CONTRACT_ADDRESS) throw new Error("Set VITE_CONTRACT_ADDRESS in frontend/.env");
  return new ethers.Contract(CONTRACT_ADDRESS, ABI, signerOrProvider);
}
